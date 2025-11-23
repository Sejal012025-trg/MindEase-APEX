const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const User = require('../models/User');
const JournalEntry = require('../models/JournalEntry');
const Post = require('../models/Post');
const Appointment = require('../models/Appointment');
const auth = require('../middleware/auth');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure multer storage with Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'mindease/avatars',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }]
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Get user profile with stats
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Calculate real-time stats
    const [
      journalEntries,
      forumPosts,
      forumReplies,
      appointments,
      upvotesReceived
    ] = await Promise.all([
      JournalEntry.countDocuments({ user: user._id }),
      Post.countDocuments({ author: user._id }),
      Post.countDocuments({ 'replies.author': user._id }),
      Appointment.countDocuments({ user: user._id, status: 'completed' }),
      Post.aggregate([
        { $match: { author: user._id } },
        { $group: { _id: null, total: { $sum: '$upvotes' } } }
      ])
    ]);

    // Update user stats
    const stats = {
      journalEntries,
      forumPosts,
      forumReplies,
      appointments,
      upvotesReceived: upvotesReceived[0]?.total || 0,
      daysActive: user.stats?.daysActive || calculateDaysActive(user),
      streak: user.stats?.streak || { current: 0, longest: 0 }
    };

    // Check and award badges
    await checkAndAwardBadges(user, stats);

    // Refresh user data after badge check
    const updatedUser = await User.findById(req.user.id).select('-password');

    res.json({
      user: updatedUser,
      stats
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.patch('/profile', auth, async (req, res) => {
  try {
    const { name, bio, location } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (bio !== undefined) updates.bio = bio;
    if (location !== undefined) updates.location = location;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Upload avatar
router.post('/avatar', auth, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Delete old avatar from Cloudinary if exists
    const user = await User.findById(req.user.id);
    if (user.avatar) {
      const publicId = extractPublicId(user.avatar);
      if (publicId) {
        await cloudinary.uploader.destroy(publicId).catch(console.error);
      }
    }

    // Update user with new avatar URL
    user.avatar = req.file.path;
    await user.save();

    res.json({
      message: 'Avatar uploaded successfully',
      avatarUrl: req.file.path
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    res.status(500).json({ error: 'Failed to upload avatar' });
  }
});

// Delete avatar
router.delete('/avatar', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (user.avatar) {
      const publicId = extractPublicId(user.avatar);
      if (publicId) {
        await cloudinary.uploader.destroy(publicId).catch(console.error);
      }

      user.avatar = '';
      await user.save();
    }

    res.json({ message: 'Avatar deleted successfully' });
  } catch (error) {
    console.error('Delete avatar error:', error);
    res.status(500).json({ error: 'Failed to delete avatar' });
  }
});

// Get user stats (detailed)
router.get('/:id/stats', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get detailed stats
    const [
      journalStats,
      forumStats,
      appointmentStats,
      recentActivity
    ] = await Promise.all([
      // Journal stats
      JournalEntry.aggregate([
        { $match: { user: user._id } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            emotionBreakdown: {
              $push: '$emotion'
            }
          }
        }
      ]),
      // Forum stats
      Post.aggregate([
        { $match: { author: user._id } },
        {
          $group: {
            _id: null,
            posts: { $sum: 1 },
            totalUpvotes: { $sum: '$upvotes' }
          }
        }
      ]),
      // Appointment stats
      Appointment.aggregate([
        { $match: { user: user._id } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),
      // Recent activity
      Promise.all([
        JournalEntry.find({ user: user._id }).sort({ createdAt: -1 }).limit(5).select('createdAt'),
        Post.find({ author: user._id }).sort({ createdAt: -1 }).limit(5).select('createdAt')
      ])
    ]);

    res.json({
      journal: journalStats[0] || { total: 0, emotionBreakdown: [] },
      forum: forumStats[0] || { posts: 0, totalUpvotes: 0 },
      appointments: appointmentStats,
      recentActivity: {
        journal: recentActivity[0],
        forum: recentActivity[1]
      },
      badges: user.badges,
      streak: user.stats?.streak || { current: 0, longest: 0 }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Helper function to extract Cloudinary public ID
function extractPublicId(url) {
  try {
    const parts = url.split('/');
    const filename = parts[parts.length - 1];
    return `mindease/avatars/${filename.split('.')[0]}`;
  } catch (error) {
    return null;
  }
}

// Helper function to calculate days active
function calculateDaysActive(user) {
  const createdAt = new Date(user.createdAt);
  const now = new Date();
  const diffTime = Math.abs(now - createdAt);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

// Helper function to check and award badges
async function checkAndAwardBadges(user, stats) {
  const badgesToCheck = [
    {
      id: 'first-journal',
      name: 'First Entry',
      description: 'Created your first journal entry',
      icon: 'FileText',
      condition: () => stats.journalEntries >= 1
    },
    {
      id: 'journal-master',
      name: 'Journal Master',
      description: 'Written 50 journal entries',
      icon: 'FileText',
      condition: () => stats.journalEntries >= 50
    },
    {
      id: 'first-post',
      name: 'Community Voice',
      description: 'Made your first forum post',
      icon: 'MessageCircle',
      condition: () => stats.forumPosts >= 1
    },
    {
      id: 'community-leader',
      name: 'Community Leader',
      description: 'Received 100 upvotes on your posts',
      icon: 'Heart',
      condition: () => stats.upvotesReceived >= 100
    },
    {
      id: 'first-appointment',
      name: 'Taking Action',
      description: 'Completed your first counseling session',
      icon: 'Video',
      condition: () => stats.appointments >= 1
    },
    {
      id: 'wellness-warrior',
      name: 'Wellness Warrior',
      description: 'Completed 20 breathing exercises',
      icon: 'Activity',
      condition: () => (user.stats?.breathingExercises || 0) >= 20
    },
    {
      id: 'week-streak',
      name: 'Week Warrior',
      description: 'Maintained a 7-day activity streak',
      icon: 'Zap',
      condition: () => (user.stats?.streak?.current || 0) >= 7
    },
    {
      id: 'month-streak',
      name: 'Month Champion',
      description: 'Maintained a 30-day activity streak',
      icon: 'Target',
      condition: () => (user.stats?.streak?.current || 0) >= 30
    },
    {
      id: 'helpful-member',
      name: 'Helpful Member',
      description: 'Received 50 upvotes on replies',
      icon: 'Star',
      condition: () => stats.upvotesReceived >= 50
    }
  ];

  const existingBadgeIds = user.badges.map(b => b.id);
  const newBadges = [];

  for (const badge of badgesToCheck) {
    if (!existingBadgeIds.includes(badge.id) && badge.condition()) {
      newBadges.push({
        id: badge.id,
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        earnedAt: new Date()
      });
    }
  }

  if (newBadges.length > 0) {
    user.badges.push(...newBadges);
    await user.save();
  }
}

module.exports = router;
