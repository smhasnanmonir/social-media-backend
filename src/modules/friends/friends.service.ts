import { eq, and, or, desc } from "drizzle-orm";
import { db } from "../../database/index.js";
import { friends, users } from "../../database/schema.js";
import {
  SendFriendRequestInput,
  UpdateFriendRequestInput,
} from "../../types/schemas.js";

export class FriendsService {
  async sendFriendRequest(requesterId: string, data: SendFriendRequestInput) {
    const { addresseeId } = data;

    // Check if users are the same
    if (requesterId === addresseeId) {
      throw new Error("Cannot send friend request to yourself");
    }

    // Check if addressee exists
    const addressee = await db
      .select()
      .from(users)
      .where(eq(users.id, addresseeId))
      .limit(1);

    if (addressee.length === 0) {
      throw new Error("User not found");
    }

    // Check if friendship already exists
    const existingFriendship = await db
      .select()
      .from(friends)
      .where(
        or(
          and(
            eq(friends.requesterId, requesterId),
            eq(friends.addresseeId, addresseeId)
          ),
          and(
            eq(friends.requesterId, addresseeId),
            eq(friends.addresseeId, requesterId)
          )
        )
      )
      .limit(1);

    if (existingFriendship.length > 0) {
      const friendship = existingFriendship[0];
      if (friendship.status === "accepted") {
        throw new Error("Already friends");
      } else if (friendship.status === "pending") {
        throw new Error("Friend request already pending");
      } else if (friendship.status === "blocked") {
        throw new Error("Cannot send friend request to blocked user");
      }
    }

    // Create friend request
    const [friendRequest] = await db
      .insert(friends)
      .values({
        id: crypto.randomUUID(),
        requesterId,
        addresseeId,
        status: "pending",
      })
      .returning();

    return friendRequest;
  }

  async getFriendRequests(userId: string) {
    const requests = await db
      .select({
        id: friends.id,
        status: friends.status,
        createdAt: friends.createdAt,
        requester: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(friends)
      .innerJoin(users, eq(friends.requesterId, users.id))
      .where(eq(friends.addresseeId, userId))
      .orderBy(desc(friends.createdAt));

    return requests;
  }

  async getSentFriendRequests(userId: string) {
    const requests = await db
      .select({
        id: friends.id,
        status: friends.status,
        createdAt: friends.createdAt,
        addressee: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(friends)
      .innerJoin(users, eq(friends.addresseeId, users.id))
      .where(eq(friends.requesterId, userId))
      .orderBy(desc(friends.createdAt));

    return requests;
  }

  async updateFriendRequest(
    requestId: string,
    userId: string,
    data: UpdateFriendRequestInput
  ) {
    // Check if user is the addressee of this request
    const [existingRequest] = await db
      .select()
      .from(friends)
      .where(and(eq(friends.id, requestId), eq(friends.addresseeId, userId)))
      .limit(1);

    if (!existingRequest) {
      throw new Error("Friend request not found or unauthorized");
    }

    if (existingRequest.status !== "pending") {
      throw new Error("Friend request has already been processed");
    }

    const [updatedRequest] = await db
      .update(friends)
      .set({
        status: data.status,
        updatedAt: new Date(),
      })
      .where(eq(friends.id, requestId))
      .returning();

    return updatedRequest;
  }

  async getFriends(userId: string) {
    const friendsList = await db
      .select({
        id: friends.id,
        createdAt: friends.createdAt,
        friend: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(friends)
      .innerJoin(
        users,
        or(eq(friends.requesterId, users.id), eq(friends.addresseeId, users.id))
      )
      .where(
        and(
          eq(friends.status, "accepted"),
          or(eq(friends.requesterId, userId), eq(friends.addresseeId, userId))
        )
      )
      .orderBy(desc(friends.createdAt));

    // Filter out the current user from the results
    const filteredFriends = friendsList
      .filter((friend) => friend.friend.id !== userId)
      .map((friend) => ({
        id: friend.id,
        createdAt: friend.createdAt,
        friend: friend.friend,
      }));

    return filteredFriends;
  }

  async removeFriend(friendshipId: string, userId: string) {
    // Check if user is part of this friendship
    const [existingFriendship] = await db
      .select()
      .from(friends)
      .where(
        and(
          eq(friends.id, friendshipId),
          or(eq(friends.requesterId, userId), eq(friends.addresseeId, userId))
        )
      )
      .limit(1);

    if (!existingFriendship) {
      throw new Error("Friendship not found or unauthorized");
    }

    if (existingFriendship.status !== "accepted") {
      throw new Error("Cannot remove non-accepted friendship");
    }

    await db.delete(friends).where(eq(friends.id, friendshipId));

    return { message: "Friend removed successfully" };
  }

  async blockUser(userId: string, targetUserId: string) {
    // Check if users are the same
    if (userId === targetUserId) {
      throw new Error("Cannot block yourself");
    }

    // Check if target user exists
    const targetUser = await db
      .select()
      .from(users)
      .where(eq(users.id, targetUserId))
      .limit(1);

    if (targetUser.length === 0) {
      throw new Error("User not found");
    }

    // Check if relationship already exists
    const existingRelationship = await db
      .select()
      .from(friends)
      .where(
        or(
          and(
            eq(friends.requesterId, userId),
            eq(friends.addresseeId, targetUserId)
          ),
          and(
            eq(friends.requesterId, targetUserId),
            eq(friends.addresseeId, userId)
          )
        )
      )
      .limit(1);

    if (existingRelationship.length > 0) {
      // Update existing relationship to blocked
      const [updatedRelationship] = await db
        .update(friends)
        .set({
          status: "blocked",
          updatedAt: new Date(),
        })
        .where(eq(friends.id, existingRelationship[0].id))
        .returning();

      return updatedRelationship;
    } else {
      // Create new blocked relationship
      const [blockedRelationship] = await db
        .insert(friends)
        .values({
          id: crypto.randomUUID(),
          requesterId: userId,
          addresseeId: targetUserId,
          status: "blocked",
        })
        .returning();

      return blockedRelationship;
    }
  }

  async unblockUser(userId: string, targetUserId: string) {
    const [existingRelationship] = await db
      .select()
      .from(friends)
      .where(
        and(
          or(
            and(
              eq(friends.requesterId, userId),
              eq(friends.addresseeId, targetUserId)
            ),
            and(
              eq(friends.requesterId, targetUserId),
              eq(friends.addresseeId, userId)
            )
          ),
          eq(friends.status, "blocked")
        )
      )
      .limit(1);

    if (!existingRelationship) {
      throw new Error("No blocked relationship found");
    }

    await db.delete(friends).where(eq(friends.id, existingRelationship.id));

    return { message: "User unblocked successfully" };
  }

  async getBlockedUsers(userId: string) {
    const blockedUsers = await db
      .select({
        id: friends.id,
        createdAt: friends.createdAt,
        blockedUser: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(friends)
      .innerJoin(
        users,
        or(eq(friends.requesterId, users.id), eq(friends.addresseeId, users.id))
      )
      .where(
        and(
          eq(friends.status, "blocked"),
          or(eq(friends.requesterId, userId), eq(friends.addresseeId, userId))
        )
      )
      .orderBy(desc(friends.createdAt));

    // Filter out the current user from the results
    const filteredBlockedUsers = blockedUsers
      .filter((blocked) => blocked.blockedUser.id !== userId)
      .map((blocked) => ({
        id: blocked.id,
        createdAt: blocked.createdAt,
        blockedUser: blocked.blockedUser,
      }));

    return filteredBlockedUsers;
  }

  async getFriendshipStatus(userId: string, targetUserId: string) {
    const [relationship] = await db
      .select()
      .from(friends)
      .where(
        or(
          and(
            eq(friends.requesterId, userId),
            eq(friends.addresseeId, targetUserId)
          ),
          and(
            eq(friends.requesterId, targetUserId),
            eq(friends.addresseeId, userId)
          )
        )
      )
      .limit(1);

    if (!relationship) {
      return { status: "none" };
    }

    return { status: relationship.status };
  }
}
