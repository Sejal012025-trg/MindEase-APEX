import Appointment from '../models/Appointment.js';
import Counsellor from '../models/Counsellor.js';

// @desc    Book a new appointment
// @route   POST /api/appointments
// @access  Private (Student)
export const bookAppointment = async (req, res, next) => {
  try {
    const {
      counsellorId,
      date,
      day,
      startTime,
      endTime,
      reason,
      emotionTag,
      meetingType
    } = req.body;
    
    // Check if counsellor exists
    const counsellor = await Counsellor.findById(counsellorId);
    if (!counsellor) {
      return res.status(404).json({
        success: false,
        message: 'Counsellor not found'
      });
    }
    
    // Check if slot is available
    const hasSlot = counsellor.hasAvailableSlot(day, startTime, endTime);
    if (!hasSlot) {
      return res.status(400).json({
        success: false,
        message: 'Selected time slot is not available'
      });
    }
    
    // Book the slot
    const slotBooked = await counsellor.bookSlot(day, startTime, endTime);
    if (!slotBooked) {
      return res.status(500).json({
        success: false,
        message: 'Failed to book the slot. Please try again.'
      });
    }
    
    // Create appointment
    const appointment = await Appointment.create({
      userId: req.user._id,
      counsellorId,
      date,
      day,
      startTime,
      endTime,
      reason,
      emotionTag,
      meetingType
    });
    
    // Populate counsellor details
    await appointment.populate('counsellorId', 'name email specialization imageUrl');
    
    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all appointments for logged-in user
// @route   GET /api/appointments/my-appointments
// @access  Private (Student)
export const getUserAppointments = async (req, res, next) => {
  try {
    const { status, limit = 50 } = req.query;
    
    const filter = { userId: req.user._id };
    if (status) {
      filter.status = status;
    }
    
    const appointments = await Appointment.find(filter)
      .populate('counsellorId', 'name email specialization imageUrl rating')
      .sort({ date: -1, startTime: -1 })
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get upcoming appointments for user
// @route   GET /api/appointments/upcoming
// @access  Private (Student)
export const getUpcomingAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.getUpcoming(req.user._id);
    
    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get past appointments for user
// @route   GET /api/appointments/past
// @access  Private (Student)
export const getPastAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.getPast(req.user._id);
    
    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single appointment by ID
// @route   GET /api/appointments/:id
// @access  Private
export const getAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('counsellorId', 'name email specialization imageUrl rating');
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    // Check authorization (user can only see their own appointments)
    if (appointment.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this appointment'
      });
    }
    
    res.status(200).json({
      success: true,
      appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel an appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private (Student)
export const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    // Check authorization
    if (appointment.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this appointment'
      });
    }
    
    // Check if can be cancelled
    if (!appointment.canCancel()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel appointment less than 24 hours before scheduled time'
      });
    }
    
    // Cancel appointment
    const { cancellationReason } = req.body;
    const cancelled = await appointment.cancelAppointment(cancellationReason);
    
    if (!cancelled) {
      return res.status(400).json({
        success: false,
        message: 'Appointment cannot be cancelled at this time'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete appointment and add rating
// @route   PUT /api/appointments/:id/complete
// @access  Private (Student)
export const completeAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    // Check authorization
    if (appointment.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to complete this appointment'
      });
    }
    
    const { rating, feedback } = req.body;
    
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid rating between 1 and 5'
      });
    }
    
    // Complete appointment with rating
    const completed = await appointment.completeWithRating(rating, feedback);
    
    if (!completed) {
      return res.status(400).json({
        success: false,
        message: 'Appointment cannot be completed at this time'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Appointment completed and rating submitted successfully',
      appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get counsellor's appointments (Admin)
// @route   GET /api/appointments/counsellor/:counsellorId
// @access  Private/Admin
export const getCounsellorAppointments = async (req, res, next) => {
  try {
    const { counsellorId } = req.params;
    const { status, startDate, endDate, limit = 100 } = req.query;
    
    const filter = { counsellorId };
    
    if (status) {
      filter.status = status;
    }
    
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    
    const appointments = await Appointment.find(filter)
      .populate('userId', 'name email')
      .sort({ date: -1, startTime: -1 })
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment status (Admin)
// @route   PUT /api/appointments/:id/status
// @access  Private/Admin
export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled', 'no-show'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }
    
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('userId counsellorId', 'name email');
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Appointment status updated successfully',
      appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get appointment statistics
// @route   GET /api/appointments/stats
// @access  Private/Admin
export const getAppointmentStats = async (req, res, next) => {
  try {
    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });
    const confirmedAppointments = await Appointment.countDocuments({ status: 'confirmed' });
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    const cancelledAppointments = await Appointment.countDocuments({ status: 'cancelled' });
    
    // Get appointments by emotion tag
    const emotionStats = await Appointment.aggregate([
      {
        $group: {
          _id: '$emotionTag',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);
    
    // Get appointments by meeting type
    const meetingTypeStats = await Appointment.aggregate([
      {
        $group: {
          _id: '$meetingType',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);
    
    // Get average rating
    const ratingStats = await Appointment.aggregate([
      {
        $match: { rating: { $exists: true, $ne: null } }
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalRatings: { $sum: 1 }
        }
      }
    ]);
    
    res.status(200).json({
      success: true,
      stats: {
        total: totalAppointments,
        byStatus: {
          pending: pendingAppointments,
          confirmed: confirmedAppointments,
          completed: completedAppointments,
          cancelled: cancelledAppointments
        },
        byEmotion: emotionStats,
        byMeetingType: meetingTypeStats,
        ratings: ratingStats.length > 0 ? ratingStats[0] : { averageRating: 0, totalRatings: 0 }
      }
    });
  } catch (error) {
    next(error);
  }
};
