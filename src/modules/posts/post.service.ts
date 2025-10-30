import { eq, and, desc, asc, count } from 'drizzle-orm';
import { db } from '../../database/index.js';
import { posts, comments, likes, users } from '../../database/schema.js';
import { CreatePostInput, UpdatePostInput, CreateCommentInput, UpdateCommentInput } from '../../types/schemas.js';

export class PostService {
  async createPost(userId: string, data: CreatePostInput) {
    const [post] = await db
      .insert(posts)
      .values({
        id: crypto.randomUUID(),
        userId,
        content: data.content,
        imageUrl: data.imageUrl,
        isPublic: data.isPublic,
      })
      .returning();

    return post;
  }

  async getPostById(id: string) {
    const [post] = await db
      .select({
        id: posts.id,
        content: posts.content,
        imageUrl: posts.imageUrl,
        isPublic: posts.isPublic,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        user: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(eq(posts.id, id))
      .limit(1);

    if (!post) {
      throw new Error('Post not found');
    }

    return post;
  }

  async getPosts(page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    const postsData = await db
      .select({
        id: posts.id,
        content: posts.content,
        imageUrl: posts.imageUrl,
        isPublic: posts.isPublic,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        user: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(eq(posts.isPublic, true))
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);

    return postsData;
  }

  async getUserPosts(userId: string, page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    const postsData = await db
      .select({
        id: posts.id,
        content: posts.content,
        imageUrl: posts.imageUrl,
        isPublic: posts.isPublic,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        user: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(eq(posts.userId, userId))
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);

    return postsData;
  }

  async updatePost(id: string, userId: string, data: UpdatePostInput) {
    const [updatedPost] = await db
      .update(posts)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(and(eq(posts.id, id), eq(posts.userId, userId)))
      .returning();

    if (!updatedPost) {
      throw new Error('Post not found or unauthorized');
    }

    return updatedPost;
  }

  async deletePost(id: string, userId: string) {
    const [deletedPost] = await db
      .delete(posts)
      .where(and(eq(posts.id, id), eq(posts.userId, userId)))
      .returning();

    if (!deletedPost) {
      throw new Error('Post not found or unauthorized');
    }

    return { message: 'Post deleted successfully' };
  }

  async likePost(postId: string, userId: string) {
    // Check if already liked
    const existingLike = await db
      .select()
      .from(likes)
      .where(and(eq(likes.postId, postId), eq(likes.userId, userId)))
      .limit(1);

    if (existingLike.length > 0) {
      // Unlike the post
      await db
        .delete(likes)
        .where(and(eq(likes.postId, postId), eq(likes.userId, userId)));
      
      return { liked: false, message: 'Post unliked' };
    }

    // Like the post
    await db
      .insert(likes)
      .values({
        id: crypto.randomUUID(),
        postId,
        userId,
      });

    return { liked: true, message: 'Post liked' };
  }

  async getPostLikes(postId: string) {
    const likesData = await db
      .select({
        id: likes.id,
        userId: likes.userId,
        createdAt: likes.createdAt,
        user: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(likes)
      .innerJoin(users, eq(likes.userId, users.id))
      .where(eq(likes.postId, postId))
      .orderBy(desc(likes.createdAt));

    return likesData;
  }

  async getPostLikeCount(postId: string) {
    const [result] = await db
      .select({ count: count() })
      .from(likes)
      .where(eq(likes.postId, postId));

    return result.count;
  }

  async createComment(postId: string, userId: string, data: CreateCommentInput) {
    const [comment] = await db
      .insert(comments)
      .values({
        id: crypto.randomUUID(),
        postId,
        userId,
        content: data.content,
      })
      .returning();

    return comment;
  }

  async getPostComments(postId: string, page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    const commentsData = await db
      .select({
        id: comments.id,
        content: comments.content,
        createdAt: comments.createdAt,
        updatedAt: comments.updatedAt,
        user: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(comments)
      .innerJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.postId, postId))
      .orderBy(asc(comments.createdAt))
      .limit(limit)
      .offset(offset);

    return commentsData;
  }

  async updateComment(id: string, userId: string, data: UpdateCommentInput) {
    const [updatedComment] = await db
      .update(comments)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(and(eq(comments.id, id), eq(comments.userId, userId)))
      .returning();

    if (!updatedComment) {
      throw new Error('Comment not found or unauthorized');
    }

    return updatedComment;
  }

  async deleteComment(id: string, userId: string) {
    const [deletedComment] = await db
      .delete(comments)
      .where(and(eq(comments.id, id), eq(comments.userId, userId)))
      .returning();

    if (!deletedComment) {
      throw new Error('Comment not found or unauthorized');
    }

    return { message: 'Comment deleted successfully' };
  }

  async getPostWithDetails(postId: string) {
    const post = await this.getPostById(postId);
    const likes = await this.getPostLikes(postId);
    const comments = await this.getPostComments(postId);
    const likeCount = await this.getPostLikeCount(postId);

    return {
      ...post,
      likes,
      comments,
      likeCount,
    };
  }
}
