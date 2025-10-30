import { Context } from 'hono';
import { PostService } from './post.service.js';
import { AuthenticatedContext } from '../../middleware/auth.js';

export class PostController {
  private postService: PostService;

  constructor() {
    this.postService = new PostService();
  }

  async createPost(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const data = c.get('validatedData');
      const post = await this.postService.createPost(user.userId, data);
      return c.json({ post }, 201);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to create post' },
        400
      );
    }
  }

  async getPost(c: Context) {
    try {
      const id = c.req.param('id');
      const post = await this.postService.getPostById(id);
      return c.json({ post }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Post not found' },
        404
      );
    }
  }

  async getPostWithDetails(c: Context) {
    try {
      const id = c.req.param('id');
      const post = await this.postService.getPostWithDetails(id);
      return c.json({ post }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Post not found' },
        404
      );
    }
  }

  async getPosts(c: Context) {
    try {
      const page = parseInt(c.req.query('page') || '1');
      const limit = parseInt(c.req.query('limit') || '20');
      const posts = await this.postService.getPosts(page, limit);
      return c.json({ posts }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to fetch posts' },
        500
      );
    }
  }

  async getUserPosts(c: Context) {
    try {
      const userId = c.req.param('userId');
      const page = parseInt(c.req.query('page') || '1');
      const limit = parseInt(c.req.query('limit') || '20');
      const posts = await this.postService.getUserPosts(userId, page, limit);
      return c.json({ posts }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to fetch user posts' },
        500
      );
    }
  }

  async updatePost(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const id = c.req.param('id');
      const data = c.get('validatedData');
      const post = await this.postService.updatePost(id, user.userId, data);
      return c.json({ post }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to update post' },
        400
      );
    }
  }

  async deletePost(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const id = c.req.param('id');
      const result = await this.postService.deletePost(id, user.userId);
      return c.json(result, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to delete post' },
        400
      );
    }
  }

  async likePost(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const postId = c.req.param('id');
      const result = await this.postService.likePost(postId, user.userId);
      return c.json(result, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to like post' },
        400
      );
    }
  }

  async getPostLikes(c: Context) {
    try {
      const postId = c.req.param('id');
      const likes = await this.postService.getPostLikes(postId);
      return c.json({ likes }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to fetch likes' },
        500
      );
    }
  }

  async createComment(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const postId = c.req.param('id');
      const data = c.get('validatedData');
      const comment = await this.postService.createComment(postId, user.userId, data);
      return c.json({ comment }, 201);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to create comment' },
        400
      );
    }
  }

  async getPostComments(c: Context) {
    try {
      const postId = c.req.param('id');
      const page = parseInt(c.req.query('page') || '1');
      const limit = parseInt(c.req.query('limit') || '20');
      const comments = await this.postService.getPostComments(postId, page, limit);
      return c.json({ comments }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to fetch comments' },
        500
      );
    }
  }

  async updateComment(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const commentId = c.req.param('commentId');
      const data = c.get('validatedData');
      const comment = await this.postService.updateComment(commentId, user.userId, data);
      return c.json({ comment }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to update comment' },
        400
      );
    }
  }

  async deleteComment(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const commentId = c.req.param('commentId');
      const result = await this.postService.deleteComment(commentId, user.userId);
      return c.json(result, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to delete comment' },
        400
      );
    }
  }
}
