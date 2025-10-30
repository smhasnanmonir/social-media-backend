import { Context } from "hono";
import { FriendsService } from "./friends.service.js";
import { AuthenticatedContext } from "../../middleware/auth.js";

export class FriendsController {
  private friendsService: FriendsService;

  constructor() {
    this.friendsService = new FriendsService();
  }

  async sendFriendRequest(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const data = c.get("validatedData");
      const friendRequest = await this.friendsService.sendFriendRequest(
        user.userId,
        data
      );
      return c.json({ friendRequest }, 201);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Failed to send friend request",
        },
        400
      );
    }
  }

  async getFriendRequests(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const requests = await this.friendsService.getFriendRequests(user.userId);
      return c.json({ requests }, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Failed to fetch friend requests",
        },
        500
      );
    }
  }

  async getSentFriendRequests(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const requests = await this.friendsService.getSentFriendRequests(
        user.userId
      );
      return c.json({ requests }, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Failed to fetch sent friend requests",
        },
        500
      );
    }
  }

  async updateFriendRequest(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const requestId = c.req.param("requestId");
      const data = c.get("validatedData");
      const updatedRequest = await this.friendsService.updateFriendRequest(
        requestId,
        user.userId,
        data
      );
      return c.json({ friendRequest: updatedRequest }, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Failed to update friend request",
        },
        400
      );
    }
  }

  async getFriends(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const friends = await this.friendsService.getFriends(user.userId);
      return c.json({ friends }, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error ? error.message : "Failed to fetch friends",
        },
        500
      );
    }
  }

  async removeFriend(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const friendshipId = c.req.param("friendshipId");
      const result = await this.friendsService.removeFriend(
        friendshipId,
        user.userId
      );
      return c.json(result, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error ? error.message : "Failed to remove friend",
        },
        400
      );
    }
  }

  async blockUser(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const targetUserId = c.req.param("userId");
      const blockedRelationship = await this.friendsService.blockUser(
        user.userId,
        targetUserId
      );
      return c.json({ blockedRelationship }, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error ? error.message : "Failed to block user",
        },
        400
      );
    }
  }

  async unblockUser(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const targetUserId = c.req.param("userId");
      const result = await this.friendsService.unblockUser(
        user.userId,
        targetUserId
      );
      return c.json(result, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error ? error.message : "Failed to unblock user",
        },
        400
      );
    }
  }

  async getBlockedUsers(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const blockedUsers = await this.friendsService.getBlockedUsers(
        user.userId
      );
      return c.json({ blockedUsers }, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Failed to fetch blocked users",
        },
        500
      );
    }
  }

  async getFriendshipStatus(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const targetUserId = c.req.param("userId");
      const status = await this.friendsService.getFriendshipStatus(
        user.userId,
        targetUserId
      );
      return c.json(status, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Failed to get friendship status",
        },
        500
      );
    }
  }
}
