import express from 'express';
import {
  createPost,
  getPosts,
  getTrendingPosts,
  getPostsByEmotion,
  getPostsByCategory,
  searchPosts,
  getPost,
  addReply,
  upvotePost,
  upvoteReply,
  updatePost,
  deletePost,
  hidePost,
  hideReply,
  getUserPosts,
  getForumStats
} from '../controllers/forumController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/posts', getPosts);
router.get('/posts/trending', getTrendingPosts);
router.get('/posts/search', searchPosts);
router.get('/posts/emotion/:emotion', getPostsByEmotion);
router.get('/posts/category/:category', getPostsByCategory);
router.get('/posts/:id', getPost);

// Protected routes
router.post('/posts', protect, createPost);
router.post('/posts/:id/replies', protect, addReply);
router.put('/posts/:id/upvote', protect, upvotePost);
router.put('/posts/:id/replies/:replyId/upvote', protect, upvoteReply);
router.put('/posts/:id', protect, updatePost);
router.delete('/posts/:id', protect, deletePost);
router.get('/posts/user/my-posts', protect, getUserPosts);

// Admin/Moderator routes
router.put('/posts/:id/hide', protect, authorize('admin'), hidePost);
router.put('/posts/:id/replies/:replyId/hide', protect, authorize('admin'), hideReply);
router.get('/stats', protect, authorize('admin'), getForumStats);

export default router;
