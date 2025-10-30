import { Hono } from 'hono';
import { PostController } from './post.controller.js';
import { authMiddleware } from '../../middleware/auth.js';
import { validateSchema } from '../../middleware/validation.js';
import { 
  createPostSchema, 
  updatePostSchema,
  createCommentSchema,
  updateCommentSchema
} from '../../types/schemas.js';

const postRoutes = new Hono();
const postController = new PostController();

// Public routes
postRoutes.get('/', (c) => postController.getPosts(c));
postRoutes.get('/:id', (c) => postController.getPost(c));
postRoutes.get('/:id/details', (c) => postController.getPostWithDetails(c));
postRoutes.get('/:id/likes', (c) => postController.getPostLikes(c));
postRoutes.get('/:id/comments', (c) => postController.getPostComments(c));
postRoutes.get('/user/:userId', (c) => postController.getUserPosts(c));

// Protected routes
postRoutes.post('/', 
  authMiddleware, 
  validateSchema(createPostSchema), 
  (c) => postController.createPost(c)
);

postRoutes.put('/:id', 
  authMiddleware, 
  validateSchema(updatePostSchema), 
  (c) => postController.updatePost(c)
);

postRoutes.delete('/:id', authMiddleware, (c) => 
  postController.deletePost(c)
);

postRoutes.post('/:id/like', authMiddleware, (c) => 
  postController.likePost(c)
);

postRoutes.post('/:id/comments', 
  authMiddleware, 
  validateSchema(createCommentSchema), 
  (c) => postController.createComment(c)
);

postRoutes.put('/comments/:commentId', 
  authMiddleware, 
  validateSchema(updateCommentSchema), 
  (c) => postController.updateComment(c)
);

postRoutes.delete('/comments/:commentId', authMiddleware, (c) => 
  postController.deleteComment(c)
);

export default postRoutes;
