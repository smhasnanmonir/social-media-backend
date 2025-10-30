import { eq, and, desc, asc } from "drizzle-orm";
import { db } from "../../database/index.js";
import { groups, groupMembers, users } from "../../database/schema.js";
import {
  CreateGroupInput,
  UpdateGroupInput,
  AddGroupMemberInput,
  UpdateGroupMemberInput,
} from "../../types/schemas.js";

export class GroupsService {
  async createGroup(creatorId: string, data: CreateGroupInput) {
    const [group] = await db
      .insert(groups)
      .values({
        id: crypto.randomUUID(),
        name: data.name,
        description: data.description,
        creatorId,
        isPrivate: data.isPrivate,
        avatar: data.avatar,
      })
      .returning();

    // Add creator as admin
    await db.insert(groupMembers).values({
      id: crypto.randomUUID(),
      groupId: group.id,
      userId: creatorId,
      role: "admin",
    });

    return group;
  }

  async getGroupById(id: string) {
    const [group] = await db
      .select({
        id: groups.id,
        name: groups.name,
        description: groups.description,
        isPrivate: groups.isPrivate,
        avatar: groups.avatar,
        createdAt: groups.createdAt,
        updatedAt: groups.updatedAt,
        creator: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(groups)
      .innerJoin(users, eq(groups.creatorId, users.id))
      .where(eq(groups.id, id))
      .limit(1);

    if (!group) {
      throw new Error("Group not found");
    }

    return group;
  }

  async getGroups(page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    const groupsData = await db
      .select({
        id: groups.id,
        name: groups.name,
        description: groups.description,
        isPrivate: groups.isPrivate,
        avatar: groups.avatar,
        createdAt: groups.createdAt,
        updatedAt: groups.updatedAt,
        creator: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(groups)
      .innerJoin(users, eq(groups.creatorId, users.id))
      .where(eq(groups.isPrivate, false))
      .orderBy(desc(groups.createdAt))
      .limit(limit)
      .offset(offset);

    return groupsData;
  }

  async getUserGroups(userId: string) {
    const userGroups = await db
      .select({
        id: groups.id,
        name: groups.name,
        description: groups.description,
        isPrivate: groups.isPrivate,
        avatar: groups.avatar,
        createdAt: groups.createdAt,
        updatedAt: groups.updatedAt,
        role: groupMembers.role,
        joinedAt: groupMembers.joinedAt,
        creator: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(groupMembers)
      .innerJoin(groups, eq(groupMembers.groupId, groups.id))
      .innerJoin(users, eq(groups.creatorId, users.id))
      .where(eq(groupMembers.userId, userId))
      .orderBy(desc(groupMembers.joinedAt));

    return userGroups;
  }

  async updateGroup(id: string, userId: string, data: UpdateGroupInput) {
    // Check if user is admin or creator
    const [membership] = await db
      .select()
      .from(groupMembers)
      .where(and(eq(groupMembers.groupId, id), eq(groupMembers.userId, userId)))
      .limit(1);

    if (
      !membership ||
      (membership.role !== "admin" && membership.role !== "moderator")
    ) {
      // Check if user is creator
      const [group] = await db
        .select()
        .from(groups)
        .where(eq(groups.id, id))
        .limit(1);

      if (!group || group.creatorId !== userId) {
        throw new Error("Unauthorized to update group");
      }
    }

    const [updatedGroup] = await db
      .update(groups)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(groups.id, id))
      .returning();

    return updatedGroup;
  }

  async deleteGroup(id: string, userId: string) {
    // Check if user is creator
    const [group] = await db
      .select()
      .from(groups)
      .where(eq(groups.id, id))
      .limit(1);

    if (!group) {
      throw new Error("Group not found");
    }

    if (group.creatorId !== userId) {
      throw new Error("Only the creator can delete the group");
    }

    await db.delete(groups).where(eq(groups.id, id));

    return { message: "Group deleted successfully" };
  }

  async addGroupMember(
    groupId: string,
    userId: string,
    data: AddGroupMemberInput
  ) {
    // Check if user is admin or creator
    const [membership] = await db
      .select()
      .from(groupMembers)
      .where(
        and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId))
      )
      .limit(1);

    if (
      !membership ||
      (membership.role !== "admin" && membership.role !== "moderator")
    ) {
      // Check if user is creator
      const [group] = await db
        .select()
        .from(groups)
        .where(eq(groups.id, groupId))
        .limit(1);

      if (!group || group.creatorId !== userId) {
        throw new Error("Unauthorized to add members");
      }
    }

    // Check if target user exists
    const targetUser = await db
      .select()
      .from(users)
      .where(eq(users.id, data.userId))
      .limit(1);

    if (targetUser.length === 0) {
      throw new Error("User not found");
    }

    // Check if user is already a member
    const existingMembership = await db
      .select()
      .from(groupMembers)
      .where(
        and(
          eq(groupMembers.groupId, groupId),
          eq(groupMembers.userId, data.userId)
        )
      )
      .limit(1);

    if (existingMembership.length > 0) {
      throw new Error("User is already a member of this group");
    }

    const [newMembership] = await db
      .insert(groupMembers)
      .values({
        id: crypto.randomUUID(),
        groupId,
        userId: data.userId,
        role: data.role,
      })
      .returning();

    return newMembership;
  }

  async getGroupMembers(groupId: string) {
    const members = await db
      .select({
        id: groupMembers.id,
        role: groupMembers.role,
        joinedAt: groupMembers.joinedAt,
        user: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(groupMembers)
      .innerJoin(users, eq(groupMembers.userId, users.id))
      .where(eq(groupMembers.groupId, groupId))
      .orderBy(asc(groupMembers.joinedAt));

    return members;
  }

  async updateGroupMember(
    groupId: string,
    memberId: string,
    userId: string,
    data: UpdateGroupMemberInput
  ) {
    // Check if user is admin or creator
    const [membership] = await db
      .select()
      .from(groupMembers)
      .where(
        and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId))
      )
      .limit(1);

    if (
      !membership ||
      (membership.role !== "admin" && membership.role !== "moderator")
    ) {
      // Check if user is creator
      const [group] = await db
        .select()
        .from(groups)
        .where(eq(groups.id, groupId))
        .limit(1);

      if (!group || group.creatorId !== userId) {
        throw new Error("Unauthorized to update member role");
      }
    }

    const [updatedMembership] = await db
      .update(groupMembers)
      .set({
        role: data.role,
      })
      .where(eq(groupMembers.id, memberId))
      .returning();

    if (!updatedMembership) {
      throw new Error("Group member not found");
    }

    return updatedMembership;
  }

  async removeGroupMember(groupId: string, memberId: string, userId: string) {
    // Check if user is admin or creator
    const [membership] = await db
      .select()
      .from(groupMembers)
      .where(
        and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId))
      )
      .limit(1);

    if (
      !membership ||
      (membership.role !== "admin" && membership.role !== "moderator")
    ) {
      // Check if user is creator
      const [group] = await db
        .select()
        .from(groups)
        .where(eq(groups.id, groupId))
        .limit(1);

      if (!group || group.creatorId !== userId) {
        throw new Error("Unauthorized to remove members");
      }
    }

    // Check if trying to remove creator
    const [targetMembership] = await db
      .select()
      .from(groupMembers)
      .where(eq(groupMembers.id, memberId))
      .limit(1);

    if (!targetMembership) {
      throw new Error("Group member not found");
    }

    const [group] = await db
      .select()
      .from(groups)
      .where(eq(groups.id, groupId))
      .limit(1);

    if (group && group.creatorId === targetMembership.userId) {
      throw new Error("Cannot remove group creator");
    }

    await db.delete(groupMembers).where(eq(groupMembers.id, memberId));

    return { message: "Member removed successfully" };
  }

  async leaveGroup(groupId: string, userId: string) {
    // Check if user is creator
    const [group] = await db
      .select()
      .from(groups)
      .where(eq(groups.id, groupId))
      .limit(1);

    if (group && group.creatorId === userId) {
      throw new Error("Group creator cannot leave the group");
    }

    const [membership] = await db
      .select()
      .from(groupMembers)
      .where(
        and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId))
      )
      .limit(1);

    if (!membership) {
      throw new Error("You are not a member of this group");
    }

    await db.delete(groupMembers).where(eq(groupMembers.id, membership.id));

    return { message: "Left group successfully" };
  }

  async searchGroups(query: string, page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    const groupsData = await db
      .select({
        id: groups.id,
        name: groups.name,
        description: groups.description,
        isPrivate: groups.isPrivate,
        avatar: groups.avatar,
        createdAt: groups.createdAt,
        updatedAt: groups.updatedAt,
        creator: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(groups)
      .innerJoin(users, eq(groups.creatorId, users.id))
      .where(eq(groups.isPrivate, false))
      .orderBy(desc(groups.createdAt))
      .limit(limit)
      .offset(offset);

    // Filter by query (simple contains search)
    const filteredGroups = groupsData.filter(
      (group) =>
        group.name.toLowerCase().includes(query.toLowerCase()) ||
        group.description?.toLowerCase().includes(query.toLowerCase())
    );

    return filteredGroups;
  }
}
