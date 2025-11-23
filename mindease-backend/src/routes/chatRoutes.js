/**
 * Chat Routes
 */

import express from 'express';
import {
  sendMessage,
  getChatHistory,
  getUserSessions,
  clearChat,
} from '../controllers/chatController.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Public/Optional auth routes
router.post('/', optionalAuth, sendMessage);
router.get('/history/:sessionId', optionalAuth, getChatHistory);
// Clear chat session
router.delete('/:sessionId', optionalAuth, clearChat);

// Protected routes
router.get('/sessions', protect, getUserSessions);

export default router;
