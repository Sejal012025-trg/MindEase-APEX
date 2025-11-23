import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Initialize Socket.io server for real-time features
 * @param {Object} server - HTTP server instance
 * @returns {Object} Socket.io instance
 */
export const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
      credentials: true,
      methods: ['GET', 'POST']
    },
    transports: ['websocket', 'polling']
  });

  // Socket.io authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        // Allow anonymous connections for public forum viewing
        socket.isAuthenticated = false;
        socket.userId = null;
        return next();
      }

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.isAuthenticated = true;
      socket.userId = user._id;
      socket.userName = user.name;
      
      next();
    } catch (error) {
      console.error('Socket authentication error:', error);
      // Allow connection but mark as unauthenticated
      socket.isAuthenticated = false;
      socket.userId = null;
      next();
    }
  });

  // Connection event
  io.on('connection', (socket) => {
    console.log(`✅ Socket connected: ${socket.id} ${socket.isAuthenticated ? `(User: ${socket.userName})` : '(Anonymous)'}`);

    // Join forum room
    socket.on('forum:join', () => {
      socket.join('forum');
      console.log(`👥 User ${socket.id} joined forum`);
    });

    // Leave forum room
    socket.on('forum:leave', () => {
      socket.leave('forum');
      console.log(`👋 User ${socket.id} left forum`);
    });

    // Join specific post room for real-time updates
    socket.on('post:join', (postId) => {
      socket.join(`post:${postId}`);
      console.log(`📝 User ${socket.id} joined post ${postId}`);
    });

    // Leave specific post room
    socket.on('post:leave', (postId) => {
      socket.leave(`post:${postId}`);
      console.log(`📝 User ${socket.id} left post ${postId}`);
    });

    // Typing indicator for replies
    socket.on('post:typing', ({ postId, isTyping }) => {
      if (socket.isAuthenticated) {
        socket.to(`post:${postId}`).emit('post:user-typing', {
          userId: socket.userId,
          userName: socket.userName,
          isTyping
        });
      }
    });

    // Join chat room (for future AI chat enhancements)
    socket.on('chat:join', () => {
      if (socket.isAuthenticated) {
        socket.join(`chat:${socket.userId}`);
        console.log(`💬 User ${socket.userName} joined personal chat room`);
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });

    // Error handling
    socket.on('error', (error) => {
      console.error(`Socket error for ${socket.id}:`, error);
    });
  });

  return io;
};

/**
 * Socket.io event emitters for controllers
 */
export class SocketEvents {
  constructor(io) {
    this.io = io;
  }

  // Emit new post created
  emitNewPost(post) {
    this.io.to('forum').emit('forum:new-post', {
      post,
      timestamp: new Date()
    });
  }

  // Emit post updated
  emitPostUpdated(post) {
    this.io.to('forum').emit('forum:post-updated', {
      post,
      timestamp: new Date()
    });
  }

  // Emit post deleted
  emitPostDeleted(postId) {
    this.io.to('forum').emit('forum:post-deleted', {
      postId,
      timestamp: new Date()
    });
  }

  // Emit new reply added
  emitNewReply(postId, reply) {
    this.io.to(`post:${postId}`).emit('post:new-reply', {
      postId,
      reply,
      timestamp: new Date()
    });
  }

  // Emit upvote event
  emitUpvote(postId, upvotes) {
    this.io.to(`post:${postId}`).emit('post:upvote', {
      postId,
      upvotes,
      timestamp: new Date()
    });
  }

  // Emit reply upvote event
  emitReplyUpvote(postId, replyId, upvotes) {
    this.io.to(`post:${postId}`).emit('post:reply-upvote', {
      postId,
      replyId,
      upvotes,
      timestamp: new Date()
    });
  }

  // Emit post hidden (moderation)
  emitPostHidden(postId) {
    this.io.to('forum').emit('forum:post-hidden', {
      postId,
      timestamp: new Date()
    });
  }

  // Emit reply hidden (moderation)
  emitReplyHidden(postId, replyId) {
    this.io.to(`post:${postId}`).emit('post:reply-hidden', {
      postId,
      replyId,
      timestamp: new Date()
    });
  }

  // Emit appointment notification to user
  emitAppointmentNotification(userId, appointment, type) {
    this.io.to(`user:${userId}`).emit('appointment:notification', {
      type, // 'booked', 'confirmed', 'cancelled', 'reminder'
      appointment,
      timestamp: new Date()
    });
  }

  // Emit chat message (for AI chat enhancements)
  emitChatMessage(userId, message) {
    this.io.to(`chat:${userId}`).emit('chat:message', {
      message,
      timestamp: new Date()
    });
  }

  // Emit online users count
  emitOnlineCount(count) {
    this.io.to('forum').emit('forum:online-count', {
      count,
      timestamp: new Date()
    });
  }
}

export default initializeSocket;
