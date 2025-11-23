/**
 * Recommendation Controller - Phase 3
 * AI-powered personalized resource recommendations
 */

import axios from 'axios';
import Chat from '../models/Chat.js';
import Resource from '../models/Resource.js';
import MoodEntry from '../models/MoodEntry.js';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// @desc    Get personalized recommendations for user
// @route   GET /api/recommendations
// @access  Private
export const getPersonalizedRecommendations = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Fetch user's chat history
    const chats = await Chat.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5);

    // Extract user messages
    const userMessages = [];
    chats.forEach(chat => {
      chat.messages
        .filter(msg => !msg.isAI)
        .forEach(msg => userMessages.push(msg.content));
    });

    if (userMessages.length === 0) {
      // If no chat history, recommend based on mood entries
      const recentMoods = await MoodEntry.find({ userId })
        .sort({ createdAt: -1 })
        .limit(5);

      if (recentMoods.length > 0) {
        const dominantEmotion = recentMoods[0].emotion;
        return getRecommendationsByEmotion(dominantEmotion, req, res, next);
      }

      // Fallback to popular resources
      const popularResources = await Resource.find({ isPublished: true })
        .sort({ views: -1 })
        .limit(5);

      return res.status(200).json({
        success: true,
        message: 'No chat history found. Showing popular resources.',
        data: popularResources.map(r => ({
          resource: r,
          relevance_score: 0,
          reason: 'Popular resource'
        }))
      });
    }

    // Fetch all available resources
    const resources = await Resource.find({ isPublished: true }).lean();

    // Call AI service for recommendations
    try {
      const aiResponse = await axios.post(
        `${AI_SERVICE_URL}/recommend/`,
        {
          user_chat_history: userMessages.slice(-10), // Last 10 messages
          available_resources: resources.map(r => ({
            _id: r._id.toString(),
            title: r.title,
            description: r.description,
            emotion: r.emotion || []
          })),
          top_k: 5
        },
        { timeout: 10000 }
      );

      const recommendations = aiResponse.data.recommendations;

      // Enhance with full resource data
      const enhancedRecommendations = await Promise.all(
        recommendations.map(async rec => {
          const resource = await Resource.findById(rec.resource._id);
          return {
            resource,
            relevance_score: rec.relevance_score,
            reason: `${rec.relevance_score}% match based on your recent conversations`
          };
        })
      );

      res.status(200).json({
        success: true,
        count: enhancedRecommendations.length,
        data: enhancedRecommendations
      });
    } catch (aiError) {
      console.error('AI service error:', aiError.message);

      // Fallback to simple keyword matching
      const keywords = userMessages.join(' ').toLowerCase();
      const fallbackResources = resources
        .filter(r => {
          const resourceText = `${r.title} ${r.description}`.toLowerCase();
          return keywords.split(' ').some(word => resourceText.includes(word));
        })
        .slice(0, 5);

      res.status(200).json({
        success: true,
        message: 'Using fallback recommendations',
        data: fallbackResources.map(r => ({
          resource: r,
          relevance_score: 50,
          reason: 'Keyword match'
        }))
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get recommendations by emotion
// @route   GET /api/recommendations/emotion/:emotion
// @access  Private
export const getRecommendationsByEmotion = async (emotion, req, res, next) => {
  try {
    // Allow emotion as parameter or from route
    const targetEmotion = emotion || req.params.emotion;

    // Fetch all resources
    const resources = await Resource.find({ isPublished: true }).lean();

    // Call AI service
    try {
      const aiResponse = await axios.post(
        `${AI_SERVICE_URL}/recommend/emotion`,
        {
          emotion: targetEmotion,
          available_resources: resources.map(r => ({
            _id: r._id.toString(),
            title: r.title,
            description: r.description,
            emotion: r.emotion || []
          })),
          top_k: 5
        },
        { timeout: 10000 }
      );

      const recommendations = aiResponse.data.recommendations;

      const enhancedRecommendations = await Promise.all(
        recommendations.map(async rec => {
          const resource = await Resource.findById(rec.resource._id);
          return {
            resource,
            relevance_score: rec.relevance_score,
            reason: `Recommended for ${targetEmotion}`
          };
        })
      );

      res.status(200).json({
        success: true,
        emotion: targetEmotion,
        count: enhancedRecommendations.length,
        data: enhancedRecommendations
      });
    } catch (aiError) {
      console.error('AI service error:', aiError.message);

      // Fallback to emotion tag filtering
      const emotionResources = await Resource.find({
        isPublished: true,
        emotion: { $in: [targetEmotion] }
      })
        .limit(5)
        .lean();

      res.status(200).json({
        success: true,
        message: 'Using fallback emotion matching',
        emotion: targetEmotion,
        data: emotionResources.map(r => ({
          resource: r,
          relevance_score: 70,
          reason: `Tagged for ${targetEmotion}`
        }))
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Mark recommendation as helpful
// @route   POST /api/recommendations/:resourceId/helpful
// @access  Private
export const markHelpful = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.resourceId);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Add user to helpfulBy array if not already there
    if (!resource.helpfulBy) {
      resource.helpfulBy = [];
    }

    if (!resource.helpfulBy.includes(req.user._id)) {
      resource.helpfulBy.push(req.user._id);
      await resource.save();
    }

    res.status(200).json({
      success: true,
      message: 'Marked as helpful',
      helpfulCount: resource.helpfulBy.length
    });
  } catch (error) {
    next(error);
  }
};
