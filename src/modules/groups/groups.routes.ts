import { Hono } from "hono";
import { GroupsController } from "./groups.controller.js";
import { authMiddleware } from "../../middleware/auth.js";
import { validateSchema } from "../../middleware/validation.js";
import {
  createGroupSchema,
  updateGroupSchema,
  addGroupMemberSchema,
  updateGroupMemberSchema,
} from "../../types/schemas.js";

const groupsRoutes = new Hono();
const groupsController = new GroupsController();

// Public routes
groupsRoutes.get("/", (c) => groupsController.getGroups(c));
groupsRoutes.get("/search", (c) => groupsController.searchGroups(c));
groupsRoutes.get("/:id", (c) => groupsController.getGroup(c));
groupsRoutes.get("/:id/members", (c) => groupsController.getGroupMembers(c));

// Protected routes
groupsRoutes.post("/", authMiddleware, validateSchema(createGroupSchema), (c) =>
  groupsController.createGroup(c)
);

groupsRoutes.get("/user/my-groups", authMiddleware, (c) =>
  groupsController.getUserGroups(c)
);

groupsRoutes.put(
  "/:id",
  authMiddleware,
  validateSchema(updateGroupSchema),
  (c) => groupsController.updateGroup(c)
);

groupsRoutes.delete("/:id", authMiddleware, (c) =>
  groupsController.deleteGroup(c)
);

groupsRoutes.post(
  "/:id/members",
  authMiddleware,
  validateSchema(addGroupMemberSchema),
  (c) => groupsController.addGroupMember(c)
);

groupsRoutes.put(
  "/:id/members/:memberId",
  authMiddleware,
  validateSchema(updateGroupMemberSchema),
  (c) => groupsController.updateGroupMember(c)
);

groupsRoutes.delete("/:id/members/:memberId", authMiddleware, (c) =>
  groupsController.removeGroupMember(c)
);

groupsRoutes.post("/:id/leave", authMiddleware, (c) =>
  groupsController.leaveGroup(c)
);

export default groupsRoutes;
