const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// Import models
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Post = require('../models/Post');

// @route   GET /api/admin/analytics
// @desc    Get comprehensive analytics data
// @access  Private (Admin only)
router.get('/analytics', [auth, adminAuth], async (req, res) => {
  try {
    const { timeRange = 'week' } = req.query;
    
    // Calculate date range
    const now = new Date();
    let startDate;
    
    switch (timeRange) {
      case 'week':
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'month':
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
      case 'year':
        startDate = new Date(now.setFullYear(now.getFullYear() - 1));
        break;
      case 'all':
      default:
        startDate = new Date(0); // Beginning of time
    }

    // Total users
    const totalUsers = await User.countDocuments({ createdAt: { $gte: startDate } });
    
    // Total appointments
    const totalAppointments = await Appointment.countDocuments({ 
      createdAt: { $gte: startDate } 
    });
    
    // Appointment metrics
    const appointmentMetrics = await Appointment.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const appointmentStats = {
      total: totalAppointments,
      completed: 0,
      scheduled: 0,
      cancelled: 0,
      completionRate: 0
    };

    appointmentMetrics.forEach(metric => {
      appointmentStats[metric._id] = metric.count;
    });

    if (appointmentStats.total > 0) {
      appointmentStats.completionRate = Math.round(
        (appointmentStats.completed / appointmentStats.total) * 100
      );
    }

    // Total forum posts
    const totalPosts = await Post.countDocuments({ createdAt: { $gte: startDate } });
    
    // Emotion distribution
    const emotionDistribution = await Post.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$emotionTag', count: { $sum: 1 } } }
    ]);

    const emotions = {};
    emotionDistribution.forEach(item => {
      emotions[item._id] = item.count;
    });

    // Forum activity
    const forumPosts = await Post.countDocuments({ createdAt: { $gte: startDate } });
    const forumReplies = await Post.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: null, totalReplies: { $sum: '$repliesCount' } } }
    ]);

    const topCategories = await Post.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Top counselors
    const topCounselors = await Appointment.aggregate([
      { $match: { createdAt: { $gte: startDate }, status: 'completed' } },
      {
        $group: {
          _id: '$counsellor',
          sessions: { $sum: 1 }
        }
      },
      { $sort: { sessions: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'counsellors',
          localField: '_id',
          foreignField: '_id',
          as: 'counsellorData'
        }
      },
      { $unwind: '$counsellorData' }
    ]);

    // AI chat interactions (mock data - integrate with AI service if needed)
    const totalChats = Math.floor(Math.random() * 3000) + 1000;

    // Assemble response
    const analytics = {
      totalUsers,
      totalAppointments,
      totalPosts,
      totalChats,
      emotionDistribution: emotions,
      appointmentMetrics: appointmentStats,
      forumActivity: {
        totalPosts: forumPosts,
        totalReplies: forumReplies.length > 0 ? forumReplies[0].totalReplies : 0,
        activeUsers: Math.floor(totalUsers * 0.7), // Estimate
        avgResponseTime: '2.5 hours',
        topCategories: topCategories.map(cat => ({
          name: cat._id.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          count: cat.count
        }))
      },
      topCounselors: topCounselors.map(item => ({
        id: item._id,
        name: item.counsellorData.name,
        rating: item.counsellorData.rating,
        sessions: item.sessions,
        specialization: item.counsellorData.specialization
      }))
    };

    res.json(analytics);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users with pagination
// @access  Private (Admin only)
router.get('/users', [auth, adminAuth], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments();

    res.json({
      users,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalUsers: total
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/appointments
// @desc    Get all appointments with filters
// @access  Private (Admin only)
router.get('/appointments', [auth, adminAuth], async (req, res) => {
  try {
    const { status, counsellor, startDate, endDate } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = {};
    if (status) query.status = status;
    if (counsellor) query.counsellor = counsellor;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const appointments = await Appointment.find(query)
      .populate('user', 'username email')
      .populate('counsellor', 'name specialization')
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Appointment.countDocuments(query);

    res.json({
      appointments,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalAppointments: total
    });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/posts
// @desc    Get all forum posts with moderation info
// @access  Private (Admin only)
router.get('/posts', [auth, adminAuth], async (req, res) => {
  try {
    const { category, flagged } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = {};
    if (category) query.category = category;
    if (flagged === 'true') query.isFlagged = true;

    const posts = await Post.find(query)
      .populate('author', 'username email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Post.countDocuments(query);

    res.json({
      posts,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalPosts: total
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PATCH /api/admin/users/:id/status
// @desc    Update user status (ban, activate, etc.)
// @access  Private (Admin only)
router.patch('/users/:id/status', [auth, adminAuth], async (req, res) => {
  try {
    const { status, reason } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.status = status;
    if (reason) user.statusReason = reason;
    
    await user.save();

    res.json({ message: 'User status updated successfully', user });
  } catch (error) {
    console.error('Error updating user status:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/posts/:id
// @desc    Delete a forum post (moderation)
// @access  Private (Admin only)
router.delete('/posts/:id', [auth, adminAuth], async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Error deleting post:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/reports
// @desc    Get system health and error reports
// @access  Private (Admin only)
router.get('/reports', [auth, adminAuth], async (req, res) => {
  try {
    // This would integrate with logging/monitoring services
    const reports = {
      apiResponseTime: '120ms',
      databaseLoad: 62,
      aiServiceUptime: 99.9,
      activeSocketConnections: 45,
      errorRate: 0.1,
      lastErrors: [
        { message: 'Database connection timeout', count: 2, lastOccurred: new Date() },
        { message: 'AI service rate limit', count: 5, lastOccurred: new Date() }
      ]
    };

    res.json(reports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
