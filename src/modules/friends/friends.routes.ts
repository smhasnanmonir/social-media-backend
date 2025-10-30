import { Hono } from "hono";
import { FriendsController } from "./friends.controller.js";
import { authMiddleware } from "../../middleware/auth.js";
import { validateSchema } from "../../middleware/validation.js";
import {
  sendFriendRequestSchema,
  updateFriendRequestSchema,
} from "../../types/schemas.js";

const friendsRoutes = new Hono();
const friendsController = new FriendsController();

// All routes require authentication
friendsRoutes.use("*", authMiddleware);

// Friend requests
friendsRoutes.post("/requests", validateSchema(sendFriendRequestSchema), (c) =>
  friendsController.sendFriendRequest(c)
);

friendsRoutes.get("/requests", (c) => friendsController.getFriendRequests(c));

friendsRoutes.get("/requests/sent", (c) =>
  friendsController.getSentFriendRequests(c)
);

friendsRoutes.put(
  "/requests/:requestId",
  validateSchema(updateFriendRequestSchema),
  (c) => friendsController.updateFriendRequest(c)
);

// Friends management
friendsRoutes.get("/", (c) => friendsController.getFriends(c));

friendsRoutes.delete("/:friendshipId", (c) =>
  friendsController.removeFriend(c)
);

// Blocking
friendsRoutes.post("/block/:userId", (c) => friendsController.blockUser(c));

friendsRoutes.delete("/block/:userId", (c) => friendsController.unblockUser(c));

friendsRoutes.get("/blocked", (c) => friendsController.getBlockedUsers(c));

// Status
friendsRoutes.get("/status/:userId", (c) =>
  friendsController.getFriendshipStatus(c)
);

export default friendsRoutes;
