const express = require('express');
const router = express.Router();
const webpush = require('web-push');
const NotificationSubscription = require('../models/NotificationSubscription');
const auth = require('../middleware/auth');

// Configure web-push with VAPID keys
// Generate keys with: npx web-push generate-vapid-keys
const vapidKeys = {
  publicKey: process.env.VAPID_PUBLIC_KEY || '',
  privateKey: process.env.VAPID_PRIVATE_KEY || ''
};

if (vapidKeys.publicKey && vapidKeys.privateKey) {
  webpush.setVapidDetails(
    'mailto:support@mindease.com',
    vapidKeys.publicKey,
    vapidKeys.privateKey
  );
}

// Subscribe to push notifications
router.post('/subscribe', auth, async (req, res) => {
  try {
    const { endpoint, keys } = req.body;

    if (!endpoint || !keys || !keys.p256dh || !keys.auth) {
      return res.status(400).json({ error: 'Invalid subscription data' });
    }

    // Check if subscription already exists
    let subscription = await NotificationSubscription.findOne({ endpoint });

    if (subscription) {
      // Update existing subscription
      subscription.user = req.user.id;
      subscription.keys = keys;
      subscription.isActive = true;
      subscription.lastUsed = new Date();
      subscription.deviceInfo = {
        userAgent: req.headers['user-agent'],
        platform: req.headers['sec-ch-ua-platform'] || 'unknown'
      };
      await subscription.save();
    } else {
      // Create new subscription
      subscription = new NotificationSubscription({
        user: req.user.id,
        endpoint,
        keys,
        deviceInfo: {
          userAgent: req.headers['user-agent'],
          platform: req.headers['sec-ch-ua-platform'] || 'unknown'
        }
      });
      await subscription.save();
    }

    res.json({ 
      message: 'Subscription saved successfully',
      subscription: {
        id: subscription._id,
        preferences: subscription.preferences
      }
    });
  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({ error: 'Failed to save subscription' });
  }
});

// Unsubscribe from push notifications
router.post('/unsubscribe', auth, async (req, res) => {
  try {
    const { endpoint } = req.body;

    const result = await NotificationSubscription.findOneAndDelete({
      endpoint,
      user: req.user.id
    });

    if (!result) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    res.json({ message: 'Unsubscribed successfully' });
  } catch (error) {
    console.error('Unsubscribe error:', error);
    res.status(500).json({ error: 'Failed to unsubscribe' });
  }
});

// Get notification preferences
router.get('/preferences', auth, async (req, res) => {
  try {
    const subscription = await NotificationSubscription.findOne({
      user: req.user.id,
      isActive: true
    });

    if (!subscription) {
      return res.json({
        appointments: true,
        forumReplies: true,
        aiSuggestions: true,
        dailyReminders: false,
        weeklyDigest: false
      });
    }

    res.json(subscription.preferences);
  } catch (error) {
    console.error('Get preferences error:', error);
    res.status(500).json({ error: 'Failed to get preferences' });
  }
});

// Update notification preferences
router.put('/preferences', auth, async (req, res) => {
  try {
    const preferences = req.body;

    const subscription = await NotificationSubscription.findOneAndUpdate(
      { user: req.user.id, isActive: true },
      { preferences },
      { new: true }
    );

    if (!subscription) {
      return res.status(404).json({ error: 'No active subscription found' });
    }

    res.json(subscription.preferences);
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: 'Failed to update preferences' });
  }
});

// Send notification to specific user
router.post('/send', auth, async (req, res) => {
  try {
    const { userId, title, body, url, type } = req.body;

    if (!userId || !title) {
      return res.status(400).json({ error: 'userId and title are required' });
    }

    // Find all active subscriptions for the user
    const subscriptions = await NotificationSubscription.find({
      user: userId,
      isActive: true
    });

    if (subscriptions.length === 0) {
      return res.json({ message: 'No active subscriptions found' });
    }

    const payload = JSON.stringify({
      title,
      body: body || '',
      icon: '/logo192.png',
      badge: '/badge.png',
      data: {
        url: url || '/',
        type: type || 'general',
        timestamp: new Date().toISOString()
      }
    });

    // Send to all user's devices
    const results = await Promise.allSettled(
      subscriptions.map(async (subscription) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: subscription.endpoint,
              keys: subscription.keys
            },
            payload
          );
          await subscription.markAsUsed();
          return { success: true };
        } catch (error) {
          // If subscription is invalid, mark as inactive
          if (error.statusCode === 410 || error.statusCode === 404) {
            await subscription.markAsInactive();
          }
          return { success: false, error: error.message };
        }
      })
    );

    const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length;

    res.json({
      message: `Notification sent to ${successful}/${subscriptions.length} devices`,
      successful,
      total: subscriptions.length
    });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({ error: 'Failed to send notification' });
  }
});

// Send notification to multiple users (batch)
router.post('/send-batch', auth, async (req, res) => {
  try {
    const { userIds, title, body, url, type } = req.body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ error: 'userIds array is required' });
    }

    if (!title) {
      return res.status(400).json({ error: 'title is required' });
    }

    // Find all active subscriptions for the users
    const subscriptions = await NotificationSubscription.find({
      user: { $in: userIds },
      isActive: true
    });

    if (subscriptions.length === 0) {
      return res.json({ message: 'No active subscriptions found' });
    }

    const payload = JSON.stringify({
      title,
      body: body || '',
      icon: '/logo192.png',
      badge: '/badge.png',
      data: {
        url: url || '/',
        type: type || 'general',
        timestamp: new Date().toISOString()
      }
    });

    // Send to all subscriptions
    const results = await Promise.allSettled(
      subscriptions.map(async (subscription) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: subscription.endpoint,
              keys: subscription.keys
            },
            payload
          );
          await subscription.markAsUsed();
          return { success: true };
        } catch (error) {
          if (error.statusCode === 410 || error.statusCode === 404) {
            await subscription.markAsInactive();
          }
          return { success: false, error: error.message };
        }
      })
    );

    const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length;

    res.json({
      message: `Notification sent to ${successful}/${subscriptions.length} devices`,
      successful,
      total: subscriptions.length
    });
  } catch (error) {
    console.error('Send batch notification error:', error);
    res.status(500).json({ error: 'Failed to send batch notifications' });
  }
});

// Get user's notification history (for testing)
router.get('/subscriptions', auth, async (req, res) => {
  try {
    const subscriptions = await NotificationSubscription.find({
      user: req.user.id
    }).select('-keys'); // Don't expose keys

    res.json(subscriptions);
  } catch (error) {
    console.error('Get subscriptions error:', error);
    res.status(500).json({ error: 'Failed to get subscriptions' });
  }
});

module.exports = router;
