/**
 * Mood Tracking Routes - Phase 3
 */

import express from 'express';
import {
  logMood,
  getMoodHistory,
  getMoodSummary,
  getTodayMood,
  deleteMoodEntry
} from '../controllers/moodController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.post('/log', logMood);
router.get('/history', getMoodHistory);
router.get('/summary', getMoodSummary);
router.get('/today', getTodayMood);
router.delete('/:id', deleteMoodEntry);

export default router;
