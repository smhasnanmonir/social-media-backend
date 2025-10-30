# Demo Social Media Backend

A comprehensive social media backend built with TypeScript, Hono, Drizzle ORM, and TursoDB.

## Features

- **User Management**: Registration, login, profile management
- **Posts**: Create, read, update, delete posts with comments and likes
- **Friends**: Send/accept friend requests, manage friendships
- **Groups**: Create and manage groups with member roles
- **Chats**: Direct messages and group chats with reactions
- **Real-time**: WebSocket support for live messaging (ready for implementation)

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Hono (lightweight web framework)
- **Database**: TursoDB (SQLite-compatible)
- **ORM**: Drizzle ORM
- **Authentication**: JWT tokens
- **Validation**: Zod schemas

## Project Structure

```
src/
├── database/
│   ├── schema.ts          # Database schema definitions
│   └── index.ts           # Database connection
├── middleware/
│   ├── auth.ts            # JWT authentication middleware
│   └── validation.ts      # Request validation middleware
├── modules/
│   ├── users/             # User management module
│   │   ├── user.service.ts
│   │   ├── user.controller.ts
│   │   └── user.routes.ts
│   ├── posts/             # Post management module
│   │   ├── post.service.ts
│   │   ├── post.controller.ts
│   │   └── post.routes.ts
│   ├── friends/           # Friends management module
│   │   ├── friends.service.ts
│   │   ├── friends.controller.ts
│   │   └── friends.routes.ts
│   ├── groups/            # Groups management module
│   │   ├── groups.service.ts
│   │   ├── groups.controller.ts
│   │   └── groups.routes.ts
│   └── chats/             # Chat management module
│       ├── chat.service.ts
│       ├── chat.controller.ts
│       └── chat.routes.ts
├── types/
│   └── schemas.ts         # Zod validation schemas
└── index.ts               # Main application entry point
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL=@libsql://demo-social-smhasnanmonir.aws-ap-northeast-1.turso.io
DATABASE_AUTH_TOKEN=eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3NjEyOTIzMjcsImlkIjoiOGFlNmQ2OGYtNGNjZC00MjkxLWI3ODgtZjRhZDgxNzZhNzEzIiwicmlkIjoiZTQ1ZjhiOTgtYmQwYi00NzdjLWIxMGMtZWFhY2QzNzY0ZDlhIn0.3JJ1xQ417K057yFiMFzkXNcjOuzpUYO8tZPpCmr7OZdZHdJ6QULFyOvRE8ZQqgPI_Ktg6g0hS52CocKxLdbkDA
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=3000
```

### 3. Database Setup

Generate and run migrations:

```bash
npm run db:generate
npm run db:migrate
```

### 4. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login user
- `GET /api/users/profile/me` - Get current user profile (protected)
- `PUT /api/users/profile/me` - Update current user profile (protected)

### Users
- `GET /api/users` - Search users
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/username/:username` - Get user by username

### Posts
- `GET /api/posts` - Get all public posts
- `POST /api/posts` - Create new post (protected)
- `GET /api/posts/:id` - Get post by ID
- `PUT /api/posts/:id` - Update post (protected)
- `DELETE /api/posts/:id` - Delete post (protected)
- `POST /api/posts/:id/like` - Like/unlike post (protected)
- `GET /api/posts/:id/likes` - Get post likes
- `POST /api/posts/:id/comments` - Add comment (protected)
- `GET /api/posts/:id/comments` - Get post comments

### Friends
- `POST /api/friends/requests` - Send friend request (protected)
- `GET /api/friends/requests` - Get received friend requests (protected)
- `GET /api/friends/requests/sent` - Get sent friend requests (protected)
- `PUT /api/friends/requests/:requestId` - Accept/decline friend request (protected)
- `GET /api/friends` - Get friends list (protected)
- `DELETE /api/friends/:friendshipId` - Remove friend (protected)
- `POST /api/friends/block/:userId` - Block user (protected)
- `DELETE /api/friends/block/:userId` - Unblock user (protected)

### Groups
- `GET /api/groups` - Get all public groups
- `POST /api/groups` - Create new group (protected)
- `GET /api/groups/:id` - Get group by ID
- `PUT /api/groups/:id` - Update group (protected)
- `DELETE /api/groups/:id` - Delete group (protected)
- `GET /api/groups/:id/members` - Get group members
- `POST /api/groups/:id/members` - Add group member (protected)
- `PUT /api/groups/:id/members/:memberId` - Update member role (protected)
- `DELETE /api/groups/:id/members/:memberId` - Remove group member (protected)

### Chats
- `GET /api/chats/user/my-chats` - Get user chats (protected)
- `POST /api/chats` - Create new chat (protected)
- `GET /api/chats/:id` - Get chat by ID
- `GET /api/chats/:id/participants` - Get chat participants
- `POST /api/chats/:id/participants` - Add chat participant (protected)
- `DELETE /api/chats/:id/participants/:participantId` - Remove participant (protected)
- `GET /api/chats/:id/messages` - Get chat messages
- `POST /api/chats/:id/messages` - Send message (protected)
- `PUT /api/chats/messages/:messageId` - Edit message (protected)
- `DELETE /api/chats/messages/:messageId` - Delete message (protected)
- `POST /api/chats/messages/:messageId/reactions` - Add reaction (protected)
- `DELETE /api/chats/messages/:messageId/reactions` - Remove reaction (protected)

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Database Schema

The application uses the following main entities:

- **Users**: User accounts with profile information
- **Posts**: User posts with content and metadata
- **Comments**: Comments on posts
- **Likes**: Post likes
- **Friends**: Friendship relationships and requests
- **Groups**: User groups with member management
- **Chats**: Direct messages and group chats
- **Messages**: Chat messages with reactions

## Development

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:generate` - Generate database migrations
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Drizzle Studio

### Adding New Features

1. Create service layer for business logic
2. Create controller layer for request handling
3. Create routes with proper middleware
4. Add validation schemas
5. Update database schema if needed
6. Add routes to main app

## Production Deployment

1. Set proper environment variables
2. Build the application: `npm run build`
3. Run migrations: `npm run db:migrate`
4. Start the server: `npm start`

## License

ISC
# social-media-backend
# social-media-backend
