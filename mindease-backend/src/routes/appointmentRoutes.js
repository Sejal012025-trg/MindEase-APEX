import express from 'express';
import {
  bookAppointment,
  getUserAppointments,
  getUpcomingAppointments,
  getPastAppointments,
  getAppointment,
  cancelAppointment,
  completeAppointment,
  getCounsellorAppointments,
  updateAppointmentStatus,
  getAppointmentStats
} from '../controllers/appointmentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Protected routes (student)
router.post('/', protect, bookAppointment);
router.get('/my-appointments', protect, getUserAppointments);
router.get('/upcoming', protect, getUpcomingAppointments);
router.get('/past', protect, getPastAppointments);
router.get('/:id', protect, getAppointment);
router.put('/:id/cancel', protect, cancelAppointment);
router.put('/:id/complete', protect, completeAppointment);

// Admin routes
router.get('/counsellor/:counsellorId', protect, authorize('admin'), getCounsellorAppointments);
router.put('/:id/status', protect, authorize('admin'), updateAppointmentStatus);
router.get('/stats', protect, authorize('admin'), getAppointmentStats);

export default router;
