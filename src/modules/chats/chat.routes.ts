import { Hono } from 'hono';
import { ChatController } from './chat.controller.js';
import { authMiddleware } from '../../middleware/auth.js';
import { validateSchema } from '../../middleware/validation.js';
import { 
  createChatSchema, 
  addChatParticipantSchema,
  createMessageSchema,
  updateMessageSchema,
  addMessageReactionSchema
} from '../../types/schemas.js';

const chatRoutes = new Hono();
const chatController = new ChatController();

// Public routes
chatRoutes.get('/:id', (c) => chatController.getChat(c));
chatRoutes.get('/:id/details', (c) => chatController.getChatWithDetails(c));
chatRoutes.get('/:id/participants', (c) => chatController.getChatParticipants(c));
chatRoutes.get('/:id/messages', (c) => chatController.getChatMessages(c));
chatRoutes.get('/messages/:messageId/reactions', (c) => chatController.getMessageReactions(c));

// Protected routes
chatRoutes.post('/', 
  authMiddleware, 
  validateSchema(createChatSchema), 
  (c) => chatController.createChat(c)
);

chatRoutes.get('/user/my-chats', authMiddleware, (c) => 
  chatController.getUserChats(c)
);

chatRoutes.post('/:id/participants', 
  authMiddleware, 
  validateSchema(addChatParticipantSchema), 
  (c) => chatController.addChatParticipant(c)
);

chatRoutes.delete('/:id/participants/:participantId', authMiddleware, (c) => 
  chatController.removeChatParticipant(c)
);

chatRoutes.post('/:id/messages', 
  authMiddleware, 
  validateSchema(createMessageSchema), 
  (c) => chatController.createMessage(c)
);

chatRoutes.put('/messages/:messageId', 
  authMiddleware, 
  validateSchema(updateMessageSchema), 
  (c) => chatController.updateMessage(c)
);

chatRoutes.delete('/messages/:messageId', authMiddleware, (c) => 
  chatController.deleteMessage(c)
);

chatRoutes.post('/messages/:messageId/reactions', 
  authMiddleware, 
  validateSchema(addMessageReactionSchema), 
  (c) => chatController.addMessageReaction(c)
);

chatRoutes.delete('/messages/:messageId/reactions', authMiddleware, (c) => 
  chatController.removeMessageReaction(c)
);

chatRoutes.delete('/:id', authMiddleware, (c) => 
  chatController.deleteChat(c)
);

export default chatRoutes;
