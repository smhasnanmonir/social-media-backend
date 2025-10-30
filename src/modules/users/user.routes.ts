import { Hono } from 'hono';
import { UserController } from './user.controller.js';
import { authMiddleware } from '../../middleware/auth.js';
import { validateSchema } from '../../middleware/validation.js';
import { 
  createUserSchema, 
  loginSchema, 
  updateUserSchema 
} from '../../types/schemas.js';

const userRoutes = new Hono();
const userController = new UserController();

// Public routes
userRoutes.post('/register', validateSchema(createUserSchema), (c) => 
  userController.register(c)
);

userRoutes.post('/login', validateSchema(loginSchema), (c) => 
  userController.login(c)
);

userRoutes.get('/search', (c) => 
  userController.searchUsers(c)
);

userRoutes.get('/username/:username', (c) => 
  userController.getUserByUsername(c)
);

userRoutes.get('/:id', (c) => 
  userController.getUserById(c)
);

// Protected routes
userRoutes.get('/profile/me', authMiddleware, (c) => 
  userController.getProfile(c)
);

userRoutes.put('/profile/me', 
  authMiddleware, 
  validateSchema(updateUserSchema), 
  (c) => userController.updateProfile(c)
);

userRoutes.delete('/profile/me', authMiddleware, (c) => 
  userController.deleteAccount(c)
);

export default userRoutes;
