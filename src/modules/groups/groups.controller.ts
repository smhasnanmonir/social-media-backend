import { Context } from "hono";
import { GroupsService } from "./groups.service.js";
import { AuthenticatedContext } from "../../middleware/auth.js";

export class GroupsController {
  private groupsService: GroupsService;

  constructor() {
    this.groupsService = new GroupsService();
  }

  async createGroup(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const data = c.get("validatedData");
      const group = await this.groupsService.createGroup(
        user.userId,
        data as any
      );
      return c.json({ group }, 201);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error ? error.message : "Failed to create group",
        },
        400
      );
    }
  }

  async getGroup(c: Context) {
    try {
      const id = c.req.param("id");
      const group = await this.groupsService.getGroupById(id);
      return c.json({ group }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : "Group not found" },
        404
      );
    }
  }

  async getGroups(c: Context) {
    try {
      const page = parseInt(c.req.query("page") || "1");
      const limit = parseInt(c.req.query("limit") || "20");
      const groups = await this.groupsService.getGroups(page, limit);
      return c.json({ groups }, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error ? error.message : "Failed to fetch groups",
        },
        500
      );
    }
  }

  async getUserGroups(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const groups = await this.groupsService.getUserGroups(user.userId);
      return c.json({ groups }, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Failed to fetch user groups",
        },
        500
      );
    }
  }

  async updateGroup(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const id = c.req.param("id");
      const data = c.get("validatedData");
      const group = await this.groupsService.updateGroup(id, user.userId, data);
      return c.json({ group }, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error ? error.message : "Failed to update group",
        },
        400
      );
    }
  }

  async deleteGroup(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const id = c.req.param("id");
      const result = await this.groupsService.deleteGroup(id, user.userId);
      return c.json(result, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error ? error.message : "Failed to delete group",
        },
        400
      );
    }
  }

  async addGroupMember(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const groupId = c.req.param("id");
      const data = c.get("validatedData");
      const membership = await this.groupsService.addGroupMember(
        groupId,
        user.userId,
        data
      );
      return c.json({ membership }, 201);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Failed to add group member",
        },
        400
      );
    }
  }

  async getGroupMembers(c: Context) {
    try {
      const groupId = c.req.param("id");
      const members = await this.groupsService.getGroupMembers(groupId);
      return c.json({ members }, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Failed to fetch group members",
        },
        500
      );
    }
  }

  async updateGroupMember(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const groupId = c.req.param("id");
      const memberId = c.req.param("memberId");
      const data = c.get("validatedData");
      const membership = await this.groupsService.updateGroupMember(
        groupId,
        memberId,
        user.userId,
        data
      );
      return c.json({ membership }, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Failed to update group member",
        },
        400
      );
    }
  }

  async removeGroupMember(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const groupId = c.req.param("id");
      const memberId = c.req.param("memberId");
      const result = await this.groupsService.removeGroupMember(
        groupId,
        memberId,
        user.userId
      );
      return c.json(result, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Failed to remove group member",
        },
        400
      );
    }
  }

  async leaveGroup(c: AuthenticatedContext) {
    try {
      const user = c.get("user");
      const groupId = c.req.param("id");
      const result = await this.groupsService.leaveGroup(groupId, user.userId);
      return c.json(result, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error ? error.message : "Failed to leave group",
        },
        400
      );
    }
  }

  async searchGroups(c: Context) {
    try {
      const query = c.req.query("q") || "";
      const page = parseInt(c.req.query("page") || "1");
      const limit = parseInt(c.req.query("limit") || "20");

      if (!query) {
        return c.json({ groups: [] }, 200);
      }

      const groups = await this.groupsService.searchGroups(query, page, limit);
      return c.json({ groups }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : "Search failed" },
        500
      );
    }
  }
}
