import { Context } from 'hono';
import { ChatService } from './chat.service.js';
import { AuthenticatedContext } from '../../middleware/auth.js';

export class ChatController {
  private chatService: ChatService;

  constructor() {
    this.chatService = new ChatService();
  }

  async createChat(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const data = c.get('validatedData');
      const chat = await this.chatService.createChat(user.userId, data);
      return c.json({ chat }, 201);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to create chat' },
        400
      );
    }
  }

  async getChat(c: Context) {
    try {
      const id = c.req.param('id');
      const chat = await this.chatService.getChatById(id);
      return c.json({ chat }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Chat not found' },
        404
      );
    }
  }

  async getChatWithDetails(c: Context) {
    try {
      const id = c.req.param('id');
      const chat = await this.chatService.getChatWithDetails(id);
      return c.json({ chat }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Chat not found' },
        404
      );
    }
  }

  async getUserChats(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const chats = await this.chatService.getUserChats(user.userId);
      return c.json({ chats }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to fetch user chats' },
        500
      );
    }
  }

  async getChatParticipants(c: Context) {
    try {
      const chatId = c.req.param('id');
      const participants = await this.chatService.getChatParticipants(chatId);
      return c.json({ participants }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to fetch participants' },
        500
      );
    }
  }

  async addChatParticipant(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const chatId = c.req.param('id');
      const data = c.get('validatedData');
      const participant = await this.chatService.addChatParticipant(chatId, user.userId, data);
      return c.json({ participant }, 201);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to add participant' },
        400
      );
    }
  }

  async removeChatParticipant(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const chatId = c.req.param('id');
      const participantId = c.req.param('participantId');
      const result = await this.chatService.removeChatParticipant(chatId, participantId, user.userId);
      return c.json(result, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to remove participant' },
        400
      );
    }
  }

  async createMessage(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const chatId = c.req.param('id');
      const data = c.get('validatedData');
      const message = await this.chatService.createMessage(chatId, user.userId, data);
      return c.json({ message }, 201);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to create message' },
        400
      );
    }
  }

  async getChatMessages(c: Context) {
    try {
      const chatId = c.req.param('id');
      const page = parseInt(c.req.query('page') || '1');
      const limit = parseInt(c.req.query('limit') || '50');
      const messages = await this.chatService.getChatMessages(chatId, page, limit);
      return c.json({ messages }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to fetch messages' },
        500
      );
    }
  }

  async updateMessage(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const messageId = c.req.param('messageId');
      const data = c.get('validatedData');
      const message = await this.chatService.updateMessage(messageId, user.userId, data);
      return c.json({ message }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to update message' },
        400
      );
    }
  }

  async deleteMessage(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const messageId = c.req.param('messageId');
      const result = await this.chatService.deleteMessage(messageId, user.userId);
      return c.json(result, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to delete message' },
        400
      );
    }
  }

  async addMessageReaction(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const messageId = c.req.param('messageId');
      const data = c.get('validatedData');
      const reaction = await this.chatService.addMessageReaction(messageId, user.userId, data);
      return c.json({ reaction }, 201);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to add reaction' },
        400
      );
    }
  }

  async removeMessageReaction(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const messageId = c.req.param('messageId');
      const result = await this.chatService.removeMessageReaction(messageId, user.userId);
      return c.json(result, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to remove reaction' },
        400
      );
    }
  }

  async getMessageReactions(c: Context) {
    try {
      const messageId = c.req.param('messageId');
      const reactions = await this.chatService.getMessageReactions(messageId);
      return c.json({ reactions }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to fetch reactions' },
        500
      );
    }
  }

  async deleteChat(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const chatId = c.req.param('id');
      const result = await this.chatService.deleteChat(chatId, user.userId);
      return c.json(result, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to delete chat' },
        400
      );
    }
  }
}
