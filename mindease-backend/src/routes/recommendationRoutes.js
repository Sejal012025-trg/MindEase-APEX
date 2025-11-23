/**
 * Recommendation Routes - Phase 3
 */

import express from 'express';
import {
  getPersonalizedRecommendations,
  getRecommendationsByEmotion,
  markHelpful
} from '../controllers/recommendationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get('/', getPersonalizedRecommendations);
router.get('/emotion/:emotion', getRecommendationsByEmotion);
router.post('/:resourceId/helpful', markHelpful);

export default router;
