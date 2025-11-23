const mongoose = require('mongoose');

const notificationSubscriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  endpoint: {
    type: String,
    required: true,
    unique: true
  },
  keys: {
    p256dh: {
      type: String,
      required: true
    },
    auth: {
      type: String,
      required: true
    }
  },
  preferences: {
    appointments: {
      type: Boolean,
      default: true
    },
    forumReplies: {
      type: Boolean,
      default: true
    },
    aiSuggestions: {
      type: Boolean,
      default: true
    },
    dailyReminders: {
      type: Boolean,
      default: false
    },
    weeklyDigest: {
      type: Boolean,
      default: false
    }
  },
  lastUsed: {
    type: Date,
    default: Date.now
  },
  deviceInfo: {
    userAgent: String,
    platform: String
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for finding user subscriptions
notificationSubscriptionSchema.index({ user: 1, isActive: 1 });

// Update lastUsed when notification is sent successfully
notificationSubscriptionSchema.methods.markAsUsed = function() {
  this.lastUsed = new Date();
  return this.save();
};

// Mark subscription as inactive (failed delivery)
notificationSubscriptionSchema.methods.markAsInactive = function() {
  this.isActive = false;
  return this.save();
};

module.exports = mongoose.model('NotificationSubscription', notificationSubscriptionSchema);
