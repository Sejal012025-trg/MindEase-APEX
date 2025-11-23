const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Journal Entry Schema (to be added to models folder)
const JournalEntry = require('../models/JournalEntry');

// @route   GET /api/journal/entries
// @desc    Get all journal entries for the authenticated user
// @access  Private
router.get('/entries', auth, async (req, res) => {
  try {
    const entries = await JournalEntry.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(100);
    
    res.json(entries);
  } catch (error) {
    console.error('Error fetching journal entries:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/journal/entries/:id
// @desc    Get a specific journal entry
// @access  Private
router.get('/entries/:id', auth, async (req, res) => {
  try {
    const entry = await JournalEntry.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!entry) {
      return res.status(404).json({ message: 'Journal entry not found' });
    }

    res.json(entry);
  } catch (error) {
    console.error('Error fetching journal entry:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/journal/entries
// @desc    Create a new journal entry
// @access  Private
router.post('/entries', auth, async (req, res) => {
  try {
    const { title, content, emotion, isPrivate, tags } = req.body;

    // Validation
    if (!title || !content || !emotion) {
      return res.status(400).json({ message: 'Title, content, and emotion are required' });
    }

    const newEntry = new JournalEntry({
      user: req.user.id,
      title,
      content,
      emotion,
      isPrivate: isPrivate !== undefined ? isPrivate : true,
      tags: tags || []
    });

    const savedEntry = await newEntry.save();
    res.status(201).json(savedEntry);
  } catch (error) {
    console.error('Error creating journal entry:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/journal/entries/:id
// @desc    Update a journal entry
// @access  Private
router.put('/entries/:id', auth, async (req, res) => {
  try {
    const { title, content, emotion, isPrivate, tags } = req.body;

    const entry = await JournalEntry.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!entry) {
      return res.status(404).json({ message: 'Journal entry not found' });
    }

    // Update fields
    if (title) entry.title = title;
    if (content) entry.content = content;
    if (emotion) entry.emotion = emotion;
    if (isPrivate !== undefined) entry.isPrivate = isPrivate;
    if (tags) entry.tags = tags;

    const updatedEntry = await entry.save();
    res.json(updatedEntry);
  } catch (error) {
    console.error('Error updating journal entry:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/journal/entries/:id
// @desc    Delete a journal entry
// @access  Private
router.delete('/entries/:id', auth, async (req, res) => {
  try {
    const entry = await JournalEntry.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!entry) {
      return res.status(404).json({ message: 'Journal entry not found' });
    }

    res.json({ message: 'Journal entry deleted successfully' });
  } catch (error) {
    console.error('Error deleting journal entry:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/journal/stats
// @desc    Get journal statistics for the user
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const totalEntries = await JournalEntry.countDocuments({ user: req.user.id });
    
    // Emotion distribution
    const emotionStats = await JournalEntry.aggregate([
      { $match: { user: req.user.id } },
      { $group: { _id: '$emotion', count: { $sum: 1 } } }
    ]);

    // Entries by month
    const entriesByMonth = await JournalEntry.aggregate([
      { $match: { user: req.user.id } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      totalEntries,
      emotionDistribution: emotionStats.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      entriesByMonth: entriesByMonth.map(item => ({
        month: item._id,
        count: item.count
      }))
    });
  } catch (error) {
    console.error('Error fetching journal stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
