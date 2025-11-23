const schedule = require('node-schedule');
const webpush = require('web-push');
const NotificationSubscription = require('../models/NotificationSubscription');
const Appointment = require('../models/Appointment');
const Post = require('../models/Post');
const JournalEntry = require('../models/JournalEntry');

class NotificationScheduler {
  constructor() {
    this.jobs = {};
  }

  // Initialize all scheduled jobs
  init() {
    console.log('🔔 Initializing notification scheduler...');
    
    // Check upcoming appointments every hour
    this.scheduleAppointmentReminders();
    
    // Send daily wellness reminders at 9 AM
    this.scheduleDailyReminders();
    
    // Send weekly digest on Sunday at 6 PM
    this.scheduleWeeklyDigest();
    
    // Clean up inactive subscriptions daily at midnight
    this.scheduleCleanup();
    
    console.log('✅ Notification scheduler initialized');
  }

  // Check for upcoming appointments and send reminders
  scheduleAppointmentReminders() {
    // Run every hour
    this.jobs.appointmentReminders = schedule.scheduleJob('0 * * * *', async () => {
      try {
        console.log('⏰ Checking for upcoming appointments...');
        
        const now = new Date();
        const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        const in1Hour = new Date(now.getTime() + 60 * 60 * 1000);
        
        // Find appointments in the next 24 hours (not yet reminded for 24h)
        const appointments24h = await Appointment.find({
          date: { $gte: now, $lte: in24Hours },
          status: 'scheduled',
          'reminders.sent24h': { $ne: true }
        }).populate('user counsellor');
        
        // Find appointments in the next 1 hour (not yet reminded for 1h)
        const appointments1h = await Appointment.find({
          date: { $gte: now, $lte: in1Hour },
          status: 'scheduled',
          'reminders.sent1h': { $ne: true }
        }).populate('user counsellor');
        
        // Send 24-hour reminders
        for (const appointment of appointments24h) {
          await this.sendNotificationToUser(
            appointment.user._id,
            'appointments',
            'Appointment Tomorrow',
            `Your appointment with ${appointment.counsellor.name} is tomorrow at ${new Date(appointment.date).toLocaleTimeString()}`,
            `/appointments/${appointment._id}`,
            'appointment-reminder'
          );
          
          appointment.reminders = appointment.reminders || {};
          appointment.reminders.sent24h = true;
          await appointment.save();
        }
        
        // Send 1-hour reminders
        for (const appointment of appointments1h) {
          await this.sendNotificationToUser(
            appointment.user._id,
            'appointments',
            'Appointment in 1 Hour',
            `Your appointment with ${appointment.counsellor.name} starts in 1 hour`,
            `/appointments/${appointment._id}`,
            'appointment-reminder'
          );
          
          appointment.reminders = appointment.reminders || {};
          appointment.reminders.sent1h = true;
          await appointment.save();
        }
        
        console.log(`✅ Sent ${appointments24h.length} 24h and ${appointments1h.length} 1h appointment reminders`);
      } catch (error) {
        console.error('Error in appointment reminders:', error);
      }
    });
  }

  // Send daily wellness reminders
  scheduleDailyReminders() {
    // Run daily at 9 AM
    this.jobs.dailyReminders = schedule.scheduleJob('0 9 * * *', async () => {
      try {
        console.log('🌅 Sending daily wellness reminders...');
        
        // Find users who want daily reminders
        const subscriptions = await NotificationSubscription.find({
          'preferences.dailyReminders': true,
          isActive: true
        }).populate('user');
        
        const tips = [
          'Take a moment to breathe deeply and check in with yourself',
          'Remember to journal your thoughts and feelings today',
          'Try a 5-minute breathing exercise to start your day',
          'Practice gratitude - list 3 things you\'re thankful for',
          'Stay hydrated and take regular breaks throughout the day'
        ];
        
        const randomTip = tips[Math.floor(Math.random() * tips.length)];
        
        for (const subscription of subscriptions) {
          await this.sendNotificationToUser(
            subscription.user._id,
            'dailyReminders',
            'Daily Wellness Check-in',
            randomTip,
            '/journal',
            'daily-reminder'
          );
        }
        
        console.log(`✅ Sent daily reminders to ${subscriptions.length} users`);
      } catch (error) {
        console.error('Error in daily reminders:', error);
      }
    });
  }

  // Send weekly digest
  scheduleWeeklyDigest() {
    // Run every Sunday at 6 PM
    this.jobs.weeklyDigest = schedule.scheduleJob('0 18 * * 0', async () => {
      try {
        console.log('📊 Sending weekly digests...');
        
        // Find users who want weekly digest
        const subscriptions = await NotificationSubscription.find({
          'preferences.weeklyDigest': true,
          isActive: true
        }).populate('user');
        
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        
        for (const subscription of subscriptions) {
          // Get user's weekly stats
          const journalEntries = await JournalEntry.countDocuments({
            user: subscription.user._id,
            createdAt: { $gte: oneWeekAgo }
          });
          
          const forumPosts = await Post.countDocuments({
            author: subscription.user._id,
            createdAt: { $gte: oneWeekAgo }
          });
          
          const appointments = await Appointment.countDocuments({
            user: subscription.user._id,
            date: { $gte: oneWeekAgo },
            status: 'completed'
          });
          
          const message = `This week: ${journalEntries} journal entries, ${forumPosts} forum posts, ${appointments} appointments completed. Keep up the great work!`;
          
          await this.sendNotificationToUser(
            subscription.user._id,
            'weeklyDigest',
            'Your Weekly Progress',
            message,
            '/profile',
            'weekly-digest'
          );
        }
        
        console.log(`✅ Sent weekly digest to ${subscriptions.length} users`);
      } catch (error) {
        console.error('Error in weekly digest:', error);
      }
    });
  }

  // Clean up inactive subscriptions
  scheduleCleanup() {
    // Run daily at midnight
    this.jobs.cleanup = schedule.scheduleJob('0 0 * * *', async () => {
      try {
        console.log('🧹 Cleaning up inactive subscriptions...');
        
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        // Delete inactive subscriptions not used in 30 days
        const result = await NotificationSubscription.deleteMany({
          isActive: false,
          lastUsed: { $lt: thirtyDaysAgo }
        });
        
        console.log(`✅ Removed ${result.deletedCount} inactive subscriptions`);
      } catch (error) {
        console.error('Error in cleanup:', error);
      }
    });
  }

  // Send notification to user (helper method)
  async sendNotificationToUser(userId, preferenceKey, title, body, url, type) {
    try {
      const subscriptions = await NotificationSubscription.find({
        user: userId,
        isActive: true,
        [`preferences.${preferenceKey}`]: true
      });

      if (subscriptions.length === 0) {
        return;
      }

      const payload = JSON.stringify({
        title,
        body,
        icon: '/logo192.png',
        badge: '/badge.png',
        data: {
          url,
          type,
          timestamp: new Date().toISOString()
        }
      });

      for (const subscription of subscriptions) {
        try {
          await webpush.sendNotification(
            {
              endpoint: subscription.endpoint,
              keys: subscription.keys
            },
            payload
          );
          await subscription.markAsUsed();
        } catch (error) {
          if (error.statusCode === 410 || error.statusCode === 404) {
            await subscription.markAsInactive();
          }
          console.error(`Failed to send notification to ${userId}:`, error.message);
        }
      }
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  // Send notification for forum reply
  async notifyForumReply(postAuthorId, replierName, postTitle, postId) {
    await this.sendNotificationToUser(
      postAuthorId,
      'forumReplies',
      `${replierName} replied to your post`,
      `"${postTitle}"`,
      `/forum/post/${postId}`,
      'forum-reply'
    );
  }

  // Send AI suggestion notification
  async notifyAISuggestion(userId, suggestion) {
    await this.sendNotificationToUser(
      userId,
      'aiSuggestions',
      'Personalized Wellness Tip',
      suggestion,
      '/chat',
      'ai-suggestion'
    );
  }

  // Cancel all scheduled jobs
  shutdown() {
    console.log('🛑 Shutting down notification scheduler...');
    Object.values(this.jobs).forEach(job => job.cancel());
    this.jobs = {};
    console.log('✅ Notification scheduler shut down');
  }
}

// Export singleton instance
const notificationScheduler = new NotificationScheduler();

module.exports = notificationScheduler;
