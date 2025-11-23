/**
 * Mood Tracking Controller - Phase 3
 */

import MoodEntry from '../models/MoodEntry.js';

// @desc    Log a mood entry
// @route   POST /api/mood/log
// @access  Private
export const logMood = async (req, res, next) => {
  try {
    const { emotion, intensity, note, triggers } = req.body;

    const moodEntry = await MoodEntry.create({
      userId: req.user._id,
      emotion,
      intensity,
      note,
      triggers: triggers || []
    });

    res.status(201).json({
      success: true,
      data: moodEntry
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's mood history
// @route   GET /api/mood/history
// @access  Private
export const getMoodHistory = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const history = await MoodEntry.getUserMoodHistory(req.user._id, parseInt(days));

    res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get mood summary for user
// @route   GET /api/mood/summary
// @access  Private
export const getMoodSummary = async (req, res, next) => {
  try {
    const { days = 7 } = req.query;
    const summary = await MoodEntry.getMoodSummary(req.user._id, parseInt(days));

    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get today's mood entries
// @route   GET /api/mood/today
// @access  Private
export const getTodayMood = async (req, res, next) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const todayEntries = await MoodEntry.find({
      userId: req.user._id,
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: todayEntries.length,
      data: todayEntries
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a mood entry
// @route   DELETE /api/mood/:id
// @access  Private
export const deleteMoodEntry = async (req, res, next) => {
  try {
    const entry = await MoodEntry.findById(req.params.id);

    if (!entry) {
      return res.status(404).json({
        success: false,
        message: 'Mood entry not found'
      });
    }

    // Ensure user owns the entry
    if (entry.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this entry'
      });
    }

    await entry.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Mood entry deleted'
    });
  } catch (error) {
    next(error);
  }
};
