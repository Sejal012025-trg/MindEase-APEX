import express from 'express';
import {
  getDashboardStats,
  getEmotionAnalytics,
  getAppointmentMetrics,
  getForumAnalytics,
  getUserEngagement
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes are admin-only
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/analytics/emotions', getEmotionAnalytics);
router.get('/analytics/appointments', getAppointmentMetrics);
router.get('/analytics/forum', getForumAnalytics);
router.get('/analytics/engagement', getUserEngagement);

export default router;
