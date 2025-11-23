/**
 * Mood Entry Model - Phase 3
 * For tracking user emotional states over time
 */

import mongoose from 'mongoose';

const moodEntrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    emotion: {
      type: String,
      required: true,
      enum: [
        'joy',
        'sadness',
        'anger',
        'fear',
        'surprise',
        'disgust',
        'neutral',
        'anxiety',
        'calm',
        'excited',
        'stressed',
        'hopeful',
        'frustrated',
        'content'
      ]
    },
    intensity: {
      type: Number,
      min: 1,
      max: 10,
      default: 5
    },
    note: {
      type: String,
      maxlength: 500
    },
    triggers: [
      {
        type: String,
        maxlength: 100
      }
    ],
    context: {
      type: String,
      enum: ['morning', 'afternoon', 'evening', 'night'],
      default: function () {
        const hour = new Date().getHours();
        if (hour < 12) return 'morning';
        if (hour < 17) return 'afternoon';
        if (hour < 21) return 'evening';
        return 'night';
      }
    }
  },
  {
    timestamps: true
  }
);

// Index for efficient querying by date range
moodEntrySchema.index({ userId: 1, createdAt: -1 });

// Virtual for day of week
moodEntrySchema.virtual('dayOfWeek').get(function () {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[this.createdAt.getDay()];
});

// Static method to get user's mood history
moodEntrySchema.statics.getUserMoodHistory = async function (userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return this.find({
    userId,
    createdAt: { $gte: startDate }
  }).sort({ createdAt: 1 });
};

// Static method to get mood summary for a user
moodEntrySchema.statics.getMoodSummary = async function (userId, days = 7) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return this.aggregate([
    {
      $match: {
        userId: mongoose.Types.ObjectId(userId),
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: '$emotion',
        count: { $sum: 1 },
        avgIntensity: { $avg: '$intensity' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
};

export default mongoose.model('MoodEntry', moodEntrySchema);
