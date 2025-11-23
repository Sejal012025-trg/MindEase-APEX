/**
 * Admin Insights Routes - Phase 3
 * Advanced analytics and mental health insights
 */

import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  getEmotionTrends,
  getMostActiveUsers,
  getCounsellingMetrics,
  getSentimentHeatmap,
  getResourceEngagement,
  getMoodDistribution,
  getUserGrowthMetrics,
  getAIUsageStats
} from '../controllers/adminInsightsController.js';

const router = express.Router();

// All routes require admin authorization
router.use(protect);
router.use(authorize('admin'));

// Emotion trends over time
router.get('/emotion-trends', getEmotionTrends);

// Most active users (anonymized)
router.get('/active-users', getMostActiveUsers);

// Counselling session metrics
router.get('/counselling-metrics', getCounsellingMetrics);

// AI sentiment heatmap
router.get('/sentiment-heatmap', getSentimentHeatmap);

// Resource engagement analytics
router.get('/resource-engagement', getResourceEngagement);

// Mood distribution
router.get('/mood-distribution', getMoodDistribution);

// User growth metrics
router.get('/user-growth', getUserGrowthMetrics);

// AI usage statistics
router.get('/ai-usage', getAIUsageStats);

export default router;
