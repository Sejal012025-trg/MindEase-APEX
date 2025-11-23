/**
 * Admin Insights Controller - Phase 3
 * Advanced analytics aggregations
 */

import Chat from '../models/Chat.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import Resource from '../models/Resource.js';
import ForumPost from '../models/ForumPost.js';
import MoodEntry from '../models/MoodEntry.js';

// @desc    Get emotion trends over time
// @route   GET /api/admin/insights/emotion-trends
// @access  Private/Admin
export const getEmotionTrends = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Aggregate emotions from mood entries
    const emotionTrends = await MoodEntry.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            emotion: '$emotion'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.date': 1 } }
    ]);

    // Transform data for frontend charts
    const formattedData = {};
    emotionTrends.forEach(item => {
      const date = item._id.date;
      if (!formattedData[date]) {
        formattedData[date] = { date };
      }
      formattedData[date][item._id.emotion] = item.count;
    });

    res.status(200).json({
      success: true,
      data: Object.values(formattedData)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get most active users (anonymized)
// @route   GET /api/admin/insights/active-users
// @access  Private/Admin
export const getMostActiveUsers = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const activeUsers = await User.aggregate([
      {
        $lookup: {
          from: 'chats',
          localField: '_id',
          foreignField: 'userId',
          as: 'chats'
        }
      },
      {
        $lookup: {
          from: 'forumposts',
          localField: '_id',
          foreignField: 'authorId',
          as: 'posts'
        }
      },
      {
        $lookup: {
          from: 'appointments',
          localField: '_id',
          foreignField: 'userId',
          as: 'appointments'
        }
      },
      {
        $project: {
          userId: {
            $concat: ['User-', { $toString: '$_id' }]
          },
          chatCount: { $size: '$chats' },
          postCount: { $size: '$posts' },
          appointmentCount: { $size: '$appointments' },
          totalActivity: {
            $add: [
              { $size: '$chats' },
              { $size: '$posts' },
              { $size: '$appointments' }
            ]
          },
          joinDate: '$createdAt'
        }
      },
      { $sort: { totalActivity: -1 } },
      { $limit: parseInt(limit) }
    ]);

    res.status(200).json({
      success: true,
      count: activeUsers.length,
      data: activeUsers
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get counselling session completion metrics
// @route   GET /api/admin/insights/counselling-metrics
// @access  Private/Admin
export const getCounsellingMetrics = async (req, res, next) => {
  try {
    const metrics = await Appointment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const total = await Appointment.countDocuments();
    const completed = await Appointment.countDocuments({ status: 'completed' });
    const completionRate = total > 0 ? ((completed / total) * 100).toFixed(2) : 0;

    // Counsellor performance
    const counsellorStats = await Appointment.aggregate([
      {
        $match: { status: 'completed' }
      },
      {
        $group: {
          _id: '$counsellorId',
          completedSessions: { $sum: 1 },
          avgRating: { $avg: '$rating' }
        }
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
        $unwind: { path: '$counsellor', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          counsellorName: '$counsellor.name',
          completedSessions: 1,
          avgRating: { $round: ['$avgRating', 2] }
        }
      },
      { $sort: { completedSessions: -1 } },
      { $limit: 10 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        statusBreakdown: metrics,
        totalAppointments: total,
        completed,
        completionRate: `${completionRate}%`,
        topCounsellors: counsellorStats
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get AI sentiment heatmap
// @route   GET /api/admin/insights/sentiment-heatmap
// @access  Private/Admin
export const getSentimentHeatmap = async (req, res, next) => {
  try {
    const sentimentData = await Chat.aggregate([
      { $unwind: '$messages' },
      {
        $match: {
          'messages.emotion': { $exists: true, $ne: null }
        }
      },
      {
        $group: {
          _id: {
            hour: { $hour: '$messages.timestamp' },
            emotion: '$messages.emotion'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.hour': 1 } }
    ]);

    // Format for heatmap
    const heatmapData = Array.from({ length: 24 }, (_, hour) => ({
      hour: `${hour}:00`,
      ...sentimentData
        .filter(item => item._id.hour === hour)
        .reduce((acc, item) => {
          acc[item._id.emotion] = item.count;
          return acc;
        }, {})
    }));

    res.status(200).json({
      success: true,
      data: heatmapData
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get resource engagement analytics
// @route   GET /api/admin/insights/resource-engagement
// @access  Private/Admin
export const getResourceEngagement = async (req, res, next) => {
  try {
    const resourceStats = await Resource.aggregate([
      {
        $project: {
          title: 1,
          category: 1,
          views: 1,
          emotion: 1,
          helpfulCount: { $size: { $ifNull: ['$helpfulBy', []] } }
        }
      },
      { $sort: { views: -1 } },
      { $limit: 15 }
    ]);

    // Engagement by emotion
    const emotionEngagement = await Resource.aggregate([
      { $unwind: '$emotion' },
      {
        $group: {
          _id: '$emotion',
          totalViews: { $sum: '$views' },
          resourceCount: { $sum: 1 }
        }
      },
      { $sort: { totalViews: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        topResources: resourceStats,
        emotionEngagement
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get mood distribution
// @route   GET /api/admin/insights/mood-distribution
// @access  Private/Admin
export const getMoodDistribution = async (req, res, next) => {
  try {
    const distribution = await MoodEntry.aggregate([
      {
        $group: {
          _id: '$emotion',
          count: { $sum: 1 },
          avgIntensity: { $avg: '$intensity' }
        }
      },
      {
        $project: {
          emotion: '$_id',
          count: 1,
          avgIntensity: { $round: ['$avgIntensity', 2] },
          percentage: {
            $multiply: [
              { $divide: ['$count', { $sum: '$count' }] },
              100
            ]
          }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: distribution
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user growth metrics
// @route   GET /api/admin/insights/user-growth
// @access  Private/Admin
export const getUserGrowthMetrics = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const growth = await User.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          newUsers: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } },
      {
        $project: {
          date: '$_id',
          newUsers: 1,
          _id: 0
        }
      }
    ]);

    // Calculate cumulative total
    let cumulative = 0;
    const cumulativeData = growth.map(day => {
      cumulative += day.newUsers;
      return {
        ...day,
        totalUsers: cumulative
      };
    });

    res.status(200).json({
      success: true,
      data: cumulativeData
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get AI usage statistics
// @route   GET /api/admin/insights/ai-usage
// @access  Private/Admin
export const getAIUsageStats = async (req, res, next) => {
  try {
    const totalChats = await Chat.countDocuments();
    const totalMessages = await Chat.aggregate([
      { $unwind: '$messages' },
      { $count: 'total' }
    ]);

    const aiMessages = await Chat.aggregate([
      { $unwind: '$messages' },
      { $match: { 'messages.isAI': true } },
      { $count: 'total' }
    ]);

    const avgMessagesPerChat = await Chat.aggregate([
      {
        $project: {
          messageCount: { $size: '$messages' }
        }
      },
      {
        $group: {
          _id: null,
          avgMessages: { $avg: '$messageCount' }
        }
      }
    ]);

    // Emotion detection accuracy (mock data - would need labeled data for real accuracy)
    const emotionsDetected = await Chat.aggregate([
      { $unwind: '$messages' },
      {
        $match: {
          'messages.emotion': { $exists: true, $ne: null }
        }
      },
      { $count: 'total' }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalChats,
        totalMessages: totalMessages[0]?.total || 0,
        aiMessages: aiMessages[0]?.total || 0,
        avgMessagesPerChat: avgMessagesPerChat[0]?.avgMessages.toFixed(2) || 0,
        emotionsDetected: emotionsDetected[0]?.total || 0,
        emotionDetectionRate: totalMessages[0]?.total > 0
          ? ((emotionsDetected[0]?.total / totalMessages[0]?.total) * 100).toFixed(2)
          : 0
      }
    });
  } catch (error) {
    next(error);
  }
};
