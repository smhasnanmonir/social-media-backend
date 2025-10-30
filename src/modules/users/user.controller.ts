import { Context } from 'hono';
import { UserService } from './user.service.js';
import { AuthenticatedContext } from '../../middleware/auth.js';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  async register(c: Context) {
    try {
      const data = c.get('validatedData');
      const user = await this.userService.createUser(data);
      return c.json({ user }, 201);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Registration failed' },
        400
      );
    }
  }

  async login(c: Context) {
    try {
      const data = c.get('validatedData');
      const result = await this.userService.login(data);
      return c.json(result, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Login failed' },
        401
      );
    }
  }

  async getProfile(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const profile = await this.userService.getUserProfile(user.userId);
      return c.json({ user: profile }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to get profile' },
        404
      );
    }
  }

  async updateProfile(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      const data = c.get('validatedData');
      const updatedUser = await this.userService.updateUser(user.userId, data);
      return c.json({ user: updatedUser }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to update profile' },
        400
      );
    }
  }

  async getUserById(c: Context) {
    try {
      const id = c.req.param('id');
      const user = await this.userService.getUserById(id);
      return c.json({ user }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'User not found' },
        404
      );
    }
  }

  async getUserByUsername(c: Context) {
    try {
      const username = c.req.param('username');
      const user = await this.userService.getUserByUsername(username);
      return c.json({ user }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'User not found' },
        404
      );
    }
  }

  async searchUsers(c: Context) {
    try {
      const query = c.req.query('q') || '';
      const limit = parseInt(c.req.query('limit') || '20');
      
      if (!query) {
        return c.json({ users: [] }, 200);
      }

      const users = await this.userService.searchUsers(query, limit);
      return c.json({ users }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Search failed' },
        500
      );
    }
  }

  async deleteAccount(c: AuthenticatedContext) {
    try {
      const user = c.get('user');
      await this.userService.deleteUser(user.userId);
      return c.json({ message: 'Account deleted successfully' }, 200);
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : 'Failed to delete account' },
        400
      );
    }
  }
}
