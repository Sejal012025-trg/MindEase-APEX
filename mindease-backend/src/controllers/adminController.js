import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import ForumPost from '../models/ForumPost.js';
import Counsellor from '../models/Counsellor.js';
// import JournalEntry from '../models/JournalEntry.js'; // TODO: Add when journal feature is implemented

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getDashboardStats = async (req, res, next) => {
  try {
    // User statistics (anonymized)
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    
    // Get user registrations by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const userGrowth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);
    
    // Appointment statistics
    const totalAppointments = await Appointment.countDocuments();
    const upcomingAppointments = await Appointment.countDocuments({
      status: { $in: ['pending', 'confirmed'] },
      date: { $gte: new Date() }
    });
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    
    // Appointment trends by month
    const appointmentTrends = await Appointment.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          cancelled: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);
    
    // Forum statistics
    const totalForumPosts = await ForumPost.countDocuments({ isHidden: false });
    const totalReplies = await ForumPost.aggregate([
      {
        $match: { isHidden: false }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$replyCount' }
        }
      }
    ]);
    
    // Counsellor statistics
    const totalCounsellors = await Counsellor.countDocuments();
    const activeCounsellors = await Counsellor.countDocuments({ isActive: true, isVerified: true });
    
    // Journal statistics (anonymized) - TODO: Implement when journal feature is available
    // const totalJournalEntries = await JournalEntry.countDocuments();
    const totalJournalEntries = 0; // Placeholder
    
    res.status(200).json({
      success: true,
      stats: {
        users: {
          total: totalUsers,
          active: activeUsers,
          growth: userGrowth
        },
        appointments: {
          total: totalAppointments,
          upcoming: upcomingAppointments,
          completed: completedAppointments,
          trends: appointmentTrends
        },
        forum: {
          totalPosts: totalForumPosts,
          totalReplies: totalReplies.length > 0 ? totalReplies[0].total : 0
        },
        counsellors: {
          total: totalCounsellors,
          active: activeCounsellors
        },
        journal: {
          totalEntries: totalJournalEntries
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get emotion analytics (anonymized)
// @route   GET /api/admin/analytics/emotions
// @access  Private/Admin
export const getEmotionAnalytics = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    
    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    } else {
      // Default to last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      dateFilter.createdAt = { $gte: thirtyDaysAgo };
    }
    
    // Emotion distribution from appointments
    const appointmentEmotions = await Appointment.aggregate([
      {
        $match: dateFilter
      },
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
    
    // Emotion distribution from forum posts
    const forumEmotions = await ForumPost.aggregate([
      {
        $match: { ...dateFilter, isHidden: false }
      },
      {
        $unwind: '$emotionTag'
      },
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
    
    // Emotion distribution from journal entries - TODO: Implement when journal feature is available
    // const journalEmotions = await JournalEntry.aggregate([
    //   {
    //     $match: dateFilter
    //   },
    //   {
    //     $group: {
    //       _id: '$mood',
    //       count: { $sum: 1 }
    //     }
    //   },
    //   {
    //     $sort: { count: -1 }
    //   }
    // ]);
    const journalEmotions = []; // Placeholder
    
    // Combine and aggregate all emotion data
    const emotionMap = {};
    
    appointmentEmotions.forEach(item => {
      if (item._id) {
        emotionMap[item._id] = (emotionMap[item._id] || 0) + item.count;
      }
    });
    
    forumEmotions.forEach(item => {
      if (item._id) {
        emotionMap[item._id] = (emotionMap[item._id] || 0) + item.count;
      }
    });
    
    journalEmotions.forEach(item => {
      if (item._id) {
        emotionMap[item._id] = (emotionMap[item._id] || 0) + item.count;
      }
    });
    
    const combinedEmotions = Object.entries(emotionMap)
      .map(([emotion, count]) => ({ emotion, count }))
      .sort((a, b) => b.count - a.count);
    
    res.status(200).json({
      success: true,
      analytics: {
        bySource: {
          appointments: appointmentEmotions,
          forum: forumEmotions,
          journal: journalEmotions
        },
        combined: combinedEmotions
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get appointment metrics
// @route   GET /api/admin/analytics/appointments
// @access  Private/Admin
export const getAppointmentMetrics = async (req, res, next) => {
  try {
    // Appointments by status
    const statusDistribution = await Appointment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);
    
    // Appointments by meeting type
    const meetingTypeDistribution = await Appointment.aggregate([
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
    
    // Appointments by counsellor specialization
    const specializationDistribution = await Appointment.aggregate([
      {
        $lookup: {
          from: 'counsellors',
          localField: 'counsellorId',
          foreignField: '_id',
          as: 'counsellor'
        }
      },
      {
        $unwind: '$counsellor'
      },
      {
        $unwind: '$counsellor.specialization'
      },
      {
        $group: {
          _id: '$counsellor.specialization',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);
    
    // Average rating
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
    
    // Cancellation rate
    const totalAppointments = await Appointment.countDocuments();
    const cancelledAppointments = await Appointment.countDocuments({ status: 'cancelled' });
    const cancellationRate = totalAppointments > 0 
      ? ((cancelledAppointments / totalAppointments) * 100).toFixed(2) 
      : 0;
    
    // Completion rate
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    const completionRate = totalAppointments > 0 
      ? ((completedAppointments / totalAppointments) * 100).toFixed(2) 
      : 0;
    
    // Most booked counsellors (anonymized - only show counts)
    const topCounsellors = await Appointment.aggregate([
      {
        $group: {
          _id: '$counsellorId',
          bookingCount: { $sum: 1 }
        }
      },
      {
        $sort: { bookingCount: -1 }
      },
      {
        $limit: 5
      },
      {
        $lookup: {
          from: 'counsellors',
          localField: '_id',
          foreignField: '_id',
          as: 'counsellor'
        }
      },
      {
        $unwind: '$counsellor'
      },
      {
        $project: {
          _id: 0,
          counsellorName: '$counsellor.name',
          specialization: '$counsellor.specialization',
          bookingCount: 1,
          rating: '$counsellor.rating'
        }
      }
    ]);
    
    res.status(200).json({
      success: true,
      metrics: {
        distribution: {
          byStatus: statusDistribution,
          byMeetingType: meetingTypeDistribution,
          bySpecialization: specializationDistribution
        },
        performance: {
          averageRating: ratingStats.length > 0 ? ratingStats[0].averageRating.toFixed(2) : 0,
          totalRatings: ratingStats.length > 0 ? ratingStats[0].totalRatings : 0,
          cancellationRate: `${cancellationRate}%`,
          completionRate: `${completionRate}%`
        },
        topCounsellors
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get forum analytics
// @route   GET /api/admin/analytics/forum
// @access  Private/Admin
export const getForumAnalytics = async (req, res, next) => {
  try {
    // Posts by category
    const categoryDistribution = await ForumPost.aggregate([
      {
        $match: { isHidden: false }
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalUpvotes: { $sum: '$upvotes' },
          totalReplies: { $sum: '$replyCount' },
          totalViews: { $sum: '$views' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);
    
    // Posts by emotion
    const emotionDistribution = await ForumPost.aggregate([
      {
        $match: { isHidden: false }
      },
      {
        $unwind: '$emotionTag'
      },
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
    
    // Engagement metrics
    const engagementStats = await ForumPost.aggregate([
      {
        $match: { isHidden: false }
      },
      {
        $group: {
          _id: null,
          totalPosts: { $sum: 1 },
          totalUpvotes: { $sum: '$upvotes' },
          totalReplies: { $sum: '$replyCount' },
          totalViews: { $sum: '$views' },
          averageUpvotes: { $avg: '$upvotes' },
          averageReplies: { $avg: '$replyCount' },
          averageViews: { $avg: '$views' }
        }
      }
    ]);
    
    // Most active time periods
    const activityByHour = await ForumPost.aggregate([
      {
        $match: { isHidden: false }
      },
      {
        $group: {
          _id: { $hour: '$createdAt' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);
    
    // Anonymous vs identified posts
    const anonymityStats = await ForumPost.aggregate([
      {
        $match: { isHidden: false }
      },
      {
        $group: {
          _id: '$isAnonymous',
          count: { $sum: 1 }
        }
      }
    ]);
    
    res.status(200).json({
      success: true,
      analytics: {
        distribution: {
          byCategory: categoryDistribution,
          byEmotion: emotionDistribution
        },
        engagement: engagementStats.length > 0 ? {
          totalPosts: engagementStats[0].totalPosts,
          totalUpvotes: engagementStats[0].totalUpvotes,
          totalReplies: engagementStats[0].totalReplies,
          totalViews: engagementStats[0].totalViews,
          averageUpvotes: parseFloat(engagementStats[0].averageUpvotes.toFixed(2)),
          averageReplies: parseFloat(engagementStats[0].averageReplies.toFixed(2)),
          averageViews: parseFloat(engagementStats[0].averageViews.toFixed(2))
        } : {},
        activity: {
          byHour: activityByHour
        },
        anonymity: anonymityStats
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user engagement metrics (anonymized)
// @route   GET /api/admin/analytics/engagement
// @access  Private/Admin
export const getUserEngagement = async (req, res, next) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    // Daily active users
    const dailyActiveUsers = await User.aggregate([
      {
        $match: {
          lastLogin: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        }
      },
      {
        $count: 'count'
      }
    ]);
    
    // Weekly active users
    const weeklyActiveUsers = await User.aggregate([
      {
        $match: {
          lastLogin: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $count: 'count'
      }
    ]);
    
    // Monthly active users
    const monthlyActiveUsers = await User.aggregate([
      {
        $match: {
          lastLogin: { $gte: thirtyDaysAgo }
        }
      },
      {
        $count: 'count'
      }
    ]);
    
    // Feature usage - TODO: Update when journal feature is available
    // const journalUsers = await JournalEntry.distinct('userId', {
    //   createdAt: { $gte: thirtyDaysAgo }
    // });
    const journalUsers = []; // Placeholder
    
    const forumUsers = await ForumPost.distinct('authorId', {
      createdAt: { $gte: thirtyDaysAgo }
    });
    
    const appointmentUsers = await Appointment.distinct('userId', {
      createdAt: { $gte: thirtyDaysAgo }
    });
    
    res.status(200).json({
      success: true,
      engagement: {
        activeUsers: {
          daily: dailyActiveUsers.length > 0 ? dailyActiveUsers[0].count : 0,
          weekly: weeklyActiveUsers.length > 0 ? weeklyActiveUsers[0].count : 0,
          monthly: monthlyActiveUsers.length > 0 ? monthlyActiveUsers[0].count : 0
        },
        featureUsage: {
          journal: journalUsers.length,
          forum: forumUsers.length,
          appointments: appointmentUsers.length
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
