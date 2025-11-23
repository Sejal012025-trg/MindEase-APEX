import express from 'express';
import {
  getCounsellors,
  getCounsellor,
  getCounsellorAvailability,
  getCounsellorsBySpecialization,
  createCounsellor,
  updateCounsellor,
  deleteCounsellor,
  seedCounsellors
} from '../controllers/counsellorController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getCounsellors);
router.get('/specialization/:spec', getCounsellorsBySpecialization);
router.get('/:id', getCounsellor);
router.get('/:id/availability', getCounsellorAvailability);

// Admin routes
router.post('/', protect, authorize('admin'), createCounsellor);
router.put('/:id', protect, authorize('admin'), updateCounsellor);
router.delete('/:id', protect, authorize('admin'), deleteCounsellor);
router.post('/seed', protect, authorize('admin'), seedCounsellors);

export default router;
