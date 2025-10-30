import { z } from 'zod';

// User schemas
export const createUserSchema = z.object({
  username: z.string().min(3).max(30),
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  bio: z.string().max(500).optional(),
});

export const updateUserSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  bio: z.string().max(500).optional(),
  avatar: z.string().url().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

// Post schemas
export const createPostSchema = z.object({
  content: z.string().min(1).max(2000),
  imageUrl: z.string().url().optional(),
  isPublic: z.boolean().default(true),
});

export const updatePostSchema = z.object({
  content: z.string().min(1).max(2000).optional(),
  imageUrl: z.string().url().optional(),
  isPublic: z.boolean().optional(),
});

// Comment schemas
export const createCommentSchema = z.object({
  content: z.string().min(1).max(500),
});

export const updateCommentSchema = z.object({
  content: z.string().min(1).max(500),
});

// Friend schemas
export const sendFriendRequestSchema = z.object({
  addresseeId: z.string(),
});

export const updateFriendRequestSchema = z.object({
  status: z.enum(['accepted', 'declined', 'blocked']),
});

// Group schemas
export const createGroupSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  isPrivate: z.boolean().default(false),
  avatar: z.string().url().optional(),
});

export const updateGroupSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  isPrivate: z.boolean().optional(),
  avatar: z.string().url().optional(),
});

export const addGroupMemberSchema = z.object({
  userId: z.string(),
  role: z.enum(['admin', 'moderator', 'member']).default('member'),
});

export const updateGroupMemberSchema = z.object({
  role: z.enum(['admin', 'moderator', 'member']),
});

// Chat schemas
export const createChatSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isGroup: z.boolean().default(false),
  participantIds: z.array(z.string()).min(1),
});

export const addChatParticipantSchema = z.object({
  userId: z.string(),
});

// Message schemas
export const createMessageSchema = z.object({
  content: z.string().min(1).max(2000),
  messageType: z.enum(['text', 'image', 'file']).default('text'),
  attachmentUrl: z.string().url().optional(),
});

export const updateMessageSchema = z.object({
  content: z.string().min(1).max(2000),
});

export const addMessageReactionSchema = z.object({
  emoji: z.string().min(1).max(10),
});

// Type exports
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>;

export type SendFriendRequestInput = z.infer<typeof sendFriendRequestSchema>;
export type UpdateFriendRequestInput = z.infer<typeof updateFriendRequestSchema>;

export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type UpdateGroupInput = z.infer<typeof updateGroupSchema>;
export type AddGroupMemberInput = z.infer<typeof addGroupMemberSchema>;
export type UpdateGroupMemberInput = z.infer<typeof updateGroupMemberSchema>;

export type CreateChatInput = z.infer<typeof createChatSchema>;
export type AddChatParticipantInput = z.infer<typeof addChatParticipantSchema>;

export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type UpdateMessageInput = z.infer<typeof updateMessageSchema>;
export type AddMessageReactionInput = z.infer<typeof addMessageReactionSchema>;
