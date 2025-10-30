import { eq, and, desc, asc, count } from 'drizzle-orm';
import { db } from '../../database/index.js';
import { chats, chatParticipants, messages, messageReactions, users } from '../../database/schema.js';
import { CreateChatInput, AddChatParticipantInput, CreateMessageInput, UpdateMessageInput, AddMessageReactionInput } from '../../types/schemas.js';

export class ChatService {
  async createChat(creatorId: string, data: CreateChatInput) {
    // Create chat
    const [chat] = await db
      .insert(chats)
      .values({
        id: crypto.randomUUID(),
        name: data.name,
        isGroup: data.isGroup,
        createdBy: creatorId,
      })
      .returning();

    // Add creator as participant
    await db
      .insert(chatParticipants)
      .values({
        id: crypto.randomUUID(),
        chatId: chat.id,
        userId: creatorId,
      });

    // Add other participants
    for (const participantId of data.participantIds) {
      await db
        .insert(chatParticipants)
        .values({
          id: crypto.randomUUID(),
          chatId: chat.id,
          userId: participantId,
        });
      }
    }

    return chat;
  }

  async getChatById(id: string) {
    const [chat] = await db
      .select({
        id: chats.id,
        name: chats.name,
        isGroup: chats.isGroup,
        createdAt: chats.createdAt,
        updatedAt: chats.updatedAt,
        creator: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(chats)
      .innerJoin(users, eq(chats.createdBy, users.id))
      .where(eq(chats.id, id))
      .limit(1);

    if (!chat) {
      throw new Error('Chat not found');
    }

    return chat;
  }

  async getUserChats(userId: string) {
    const userChats = await db
      .select({
        id: chats.id,
        name: chats.name,
        isGroup: chats.isGroup,
        createdAt: chats.createdAt,
        updatedAt: chats.updatedAt,
        joinedAt: chatParticipants.joinedAt,
        creator: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(chatParticipants)
      .innerJoin(chats, eq(chatParticipants.chatId, chats.id))
      .innerJoin(users, eq(chats.createdBy, users.id))
      .where(eq(chatParticipants.userId, userId))
      .orderBy(desc(chats.updatedAt));

    return userChats;
  }

  async getChatParticipants(chatId: string) {
    const participants = await db
      .select({
        id: chatParticipants.id,
        joinedAt: chatParticipants.joinedAt,
        user: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(chatParticipants)
      .innerJoin(users, eq(chatParticipants.userId, users.id))
      .where(eq(chatParticipants.chatId, chatId))
      .orderBy(asc(chatParticipants.joinedAt));

    return participants;
  }

  async addChatParticipant(chatId: string, userId: string, data: AddChatParticipantInput) {
    // Check if user is already a participant
    const existingParticipant = await db
      .select()
      .from(chatParticipants)
      .where(and(eq(chatParticipants.chatId, chatId), eq(chatParticipants.userId, data.userId)))
      .limit(1);

    if (existingParticipant.length > 0) {
      throw new Error('User is already a participant in this chat');
    }

    // Check if target user exists
    const targetUser = await db
      .select()
      .from(users)
      .where(eq(users.id, data.userId))
      .limit(1);

    if (targetUser.length === 0) {
      throw new Error('User not found');
    }

    const [newParticipant] = await db
      .insert(chatParticipants)
      .values({
        id: crypto.randomUUID(),
        chatId,
        userId: data.userId,
      })
      .returning();

    return newParticipant;
  }

  async removeChatParticipant(chatId: string, participantId: string, userId: string) {
    // Check if user is the creator or the participant being removed
    const [chat] = await db
      .select()
      .from(chats)
      .where(eq(chats.id, chatId))
      .limit(1);

    if (!chat) {
      throw new Error('Chat not found');
    }

    const [participant] = await db
      .select()
      .from(chatParticipants)
      .where(eq(chatParticipants.id, participantId))
      .limit(1);

    if (!participant) {
      throw new Error('Participant not found');
    }

    // Only creator can remove others, or user can remove themselves
    if (chat.createdBy !== userId && participant.userId !== userId) {
      throw new Error('Unauthorized to remove participant');
    }

    // Creator cannot remove themselves
    if (chat.createdBy === userId && participant.userId === userId) {
      throw new Error('Creator cannot leave the chat');
    }

    await db
      .delete(chatParticipants)
      .where(eq(chatParticipants.id, participantId));

    return { message: 'Participant removed successfully' };
  }

  async createMessage(chatId: string, senderId: string, data: CreateMessageInput) {
    // Check if sender is a participant
    const [participant] = await db
      .select()
      .from(chatParticipants)
      .where(and(eq(chatParticipants.chatId, chatId), eq(chatParticipants.userId, senderId)))
      .limit(1);

    if (!participant) {
      throw new Error('You are not a participant in this chat');
    }

    const [message] = await db
      .insert(messages)
      .values({
        id: crypto.randomUUID(),
        chatId,
        senderId,
        content: data.content,
        messageType: data.messageType,
        attachmentUrl: data.attachmentUrl,
      })
      .returning();

    // Update chat's updatedAt timestamp
    await db
      .update(chats)
      .set({ updatedAt: new Date() })
      .where(eq(chats.id, chatId));

    return message;
  }

  async getChatMessages(chatId: string, page = 1, limit = 50) {
    const offset = (page - 1) * limit;

    // Check if user is a participant (this would be passed from controller)
    const messagesData = await db
      .select({
        id: messages.id,
        content: messages.content,
        messageType: messages.messageType,
        attachmentUrl: messages.attachmentUrl,
        isEdited: messages.isEdited,
        createdAt: messages.createdAt,
        updatedAt: messages.updatedAt,
        sender: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(messages)
      .innerJoin(users, eq(messages.senderId, users.id))
      .where(eq(messages.chatId, chatId))
      .orderBy(desc(messages.createdAt))
      .limit(limit)
      .offset(offset);

    return messagesData.reverse(); // Return in chronological order
  }

  async updateMessage(messageId: string, senderId: string, data: UpdateMessageInput) {
    const [updatedMessage] = await db
      .update(messages)
      .set({
        content: data.content,
        isEdited: true,
        updatedAt: new Date(),
      })
      .where(and(eq(messages.id, messageId), eq(messages.senderId, senderId)))
      .returning();

    if (!updatedMessage) {
      throw new Error('Message not found or unauthorized');
    }

    return updatedMessage;
  }

  async deleteMessage(messageId: string, senderId: string) {
    const [deletedMessage] = await db
      .delete(messages)
      .where(and(eq(messages.id, messageId), eq(messages.senderId, senderId)))
      .returning();

    if (!deletedMessage) {
      throw new Error('Message not found or unauthorized');
    }

    return { message: 'Message deleted successfully' };
  }

  async addMessageReaction(messageId: string, userId: string, data: AddMessageReactionInput) {
    // Check if user is a participant in the chat
    const [message] = await db
      .select()
      .from(messages)
      .where(eq(messages.id, messageId))
      .limit(1);

    if (!message) {
      throw new Error('Message not found');
    }

    const [participant] = await db
      .select()
      .from(chatParticipants)
      .where(and(eq(chatParticipants.chatId, message.chatId), eq(chatParticipants.userId, userId)))
      .limit(1);

    if (!participant) {
      throw new Error('You are not a participant in this chat');
    }

    // Check if reaction already exists
    const existingReaction = await db
      .select()
      .from(messageReactions)
      .where(and(eq(messageReactions.messageId, messageId), eq(messageReactions.userId, userId)))
      .limit(1);

    if (existingReaction.length > 0) {
      // Update existing reaction
      const [updatedReaction] = await db
        .update(messageReactions)
        .set({
          emoji: data.emoji,
        })
        .where(eq(messageReactions.id, existingReaction[0].id))
        .returning();

      return updatedReaction;
    }

    // Create new reaction
    const [newReaction] = await db
      .insert(messageReactions)
      .values({
        id: crypto.randomUUID(),
        messageId,
        userId,
        emoji: data.emoji,
      })
      .returning();

    return newReaction;
  }

  async removeMessageReaction(messageId: string, userId: string) {
    const [deletedReaction] = await db
      .delete(messageReactions)
      .where(and(eq(messageReactions.messageId, messageId), eq(messageReactions.userId, userId)))
      .returning();

    if (!deletedReaction) {
      throw new Error('Reaction not found');
    }

    return { message: 'Reaction removed successfully' };
  }

  async getMessageReactions(messageId: string) {
    const reactions = await db
      .select({
        id: messageReactions.id,
        emoji: messageReactions.emoji,
        createdAt: messageReactions.createdAt,
        user: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(messageReactions)
      .innerJoin(users, eq(messageReactions.userId, users.id))
      .where(eq(messageReactions.messageId, messageId))
      .orderBy(asc(messageReactions.createdAt));

    return reactions;
  }

  async getChatWithDetails(chatId: string) {
    const chat = await this.getChatById(chatId);
    const participants = await this.getChatParticipants(chatId);
    const messages = await this.getChatMessages(chatId, 1, 20);

    return {
      ...chat,
      participants,
      messages,
    };
  }

  async deleteChat(chatId: string, userId: string) {
    // Check if user is the creator
    const [chat] = await db
      .select()
      .from(chats)
      .where(eq(chats.id, chatId))
      .limit(1);

    if (!chat) {
      throw new Error('Chat not found');
    }

    if (chat.createdBy !== userId) {
      throw new Error('Only the creator can delete the chat');
    }

    await db
      .delete(chats)
      .where(eq(chats.id, chatId));

    return { message: 'Chat deleted successfully' };
  }
}
