import mongoose from 'mongoose';

const replySchema = new mongoose.Schema({
  author: {
    type: String,
    default: 'Anonymous'
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  content: {
    type: String,
    required: [true, 'Reply content is required'],
    maxlength: [1000, 'Reply cannot exceed 1000 characters']
  },
  isAnonymous: {
    type: Boolean,
    default: true
  },
  upvotes: {
    type: Number,
    default: 0
  },
  upvotedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isHidden: {
    type: Boolean,
    default: false
  },
  hiddenReason: {
    type: String,
    maxlength: [200, 'Hidden reason cannot exceed 200 characters']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const forumPostSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Post title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Post content is required'],
    maxlength: [5000, 'Content cannot exceed 5000 characters']
  },
  author: {
    type: String,
    default: 'Anonymous'
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isAnonymous: {
    type: Boolean,
    default: true
  },
  emotionTag: {
    type: [String],
    enum: [
      'anxiety', 'stress', 'depression', 'sadness', 'fear',
      'anger', 'loneliness', 'overwhelmed', 'hopeless', 'joy',
      'gratitude', 'hope', 'general'
    ],
    default: ['general']
  },
  category: {
    type: String,
    enum: [
      'Academic Stress',
      'Relationships',
      'Family Issues',
      'Mental Health',
      'Self Care',
      'Success Stories',
      'Seeking Advice',
      'General Discussion'
    ],
    default: 'General Discussion'
  },
  upvotes: {
    type: Number,
    default: 0
  },
  upvotedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  replies: [replySchema],
  replyCount: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  viewedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isModerated: {
    type: Boolean,
    default: false
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  isHidden: {
    type: Boolean,
    default: false
  },
  hiddenReason: {
    type: String,
    maxlength: [300, 'Hidden reason cannot exceed 300 characters']
  },
  hiddenBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  tags: {
    type: [String],
    default: []
  },
  isSupportRequest: {
    type: Boolean,
    default: false
  },
  isResolved: {
    type: Boolean,
    default: false
  },
  lastActivityAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for faster queries
forumPostSchema.index({ category: 1, createdAt: -1 });
forumPostSchema.index({ emotionTag: 1, createdAt: -1 });
forumPostSchema.index({ authorId: 1, createdAt: -1 });
forumPostSchema.index({ isPinned: -1, lastActivityAt: -1 });
forumPostSchema.index({ isHidden: 1, createdAt: -1 });
forumPostSchema.index({ tags: 1 });

// Text index for search
forumPostSchema.index({ title: 'text', content: 'text' });

// Virtual for total engagement
forumPostSchema.virtual('engagement').get(function() {
  return this.upvotes + this.replyCount + this.views;
});

// Virtual for is trending (high engagement in last 24 hours)
forumPostSchema.virtual('isTrending').get(function() {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return this.lastActivityAt > oneDayAgo && this.engagement > 10;
});

// Pre-save hook to update reply count
forumPostSchema.pre('save', function(next) {
  this.replyCount = this.replies.filter(r => !r.isHidden).length;
  next();
});

// Method to add reply
forumPostSchema.methods.addReply = async function(replyData) {
  this.replies.push(replyData);
  this.replyCount = this.replies.filter(r => !r.isHidden).length;
  this.lastActivityAt = new Date();
  await this.save();
  return this.replies[this.replies.length - 1];
};

// Method to upvote post
forumPostSchema.methods.upvotePost = async function(userId) {
  if (this.upvotedBy.includes(userId)) {
    // Remove upvote
    this.upvotedBy = this.upvotedBy.filter(id => !id.equals(userId));
    this.upvotes = Math.max(0, this.upvotes - 1);
  } else {
    // Add upvote
    this.upvotedBy.push(userId);
    this.upvotes += 1;
  }
  await this.save();
  return this;
};

// Method to upvote reply
forumPostSchema.methods.upvoteReply = async function(replyId, userId) {
  const reply = this.replies.id(replyId);
  if (!reply) {
    throw new Error('Reply not found');
  }
  
  if (reply.upvotedBy.includes(userId)) {
    // Remove upvote
    reply.upvotedBy = reply.upvotedBy.filter(id => !id.equals(userId));
    reply.upvotes = Math.max(0, reply.upvotes - 1);
  } else {
    // Add upvote
    reply.upvotedBy.push(userId);
    reply.upvotes += 1;
  }
  
  await this.save();
  return reply;
};

// Method to increment views
forumPostSchema.methods.incrementViews = async function(userId) {
  if (userId && !this.viewedBy.includes(userId)) {
    this.viewedBy.push(userId);
    this.views += 1;
    await this.save();
  } else if (!userId) {
    this.views += 1;
    await this.save();
  }
  return this;
};

// Method to hide post (moderator action)
forumPostSchema.methods.hidePost = async function(moderatorId, reason) {
  this.isHidden = true;
  this.hiddenReason = reason;
  this.hiddenBy = moderatorId;
  await this.save();
  return this;
};

// Method to hide reply (moderator action)
forumPostSchema.methods.hideReply = async function(replyId, reason) {
  const reply = this.replies.id(replyId);
  if (!reply) {
    throw new Error('Reply not found');
  }
  
  reply.isHidden = true;
  reply.hiddenReason = reason;
  this.replyCount = this.replies.filter(r => !r.isHidden).length;
  await this.save();
  return reply;
};

// Static method to get trending posts
forumPostSchema.statics.getTrending = function(limit = 10) {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return this.find({
    isHidden: false,
    lastActivityAt: { $gte: oneDayAgo }
  })
  .sort({ upvotes: -1, replyCount: -1, views: -1 })
  .limit(limit)
  .populate('authorId', 'name');
};

// Static method to get posts by emotion
forumPostSchema.statics.getByEmotion = function(emotion, limit = 20) {
  return this.find({
    isHidden: false,
    emotionTag: emotion
  })
  .sort({ lastActivityAt: -1 })
  .limit(limit)
  .populate('authorId', 'name');
};

// Static method to get posts by category
forumPostSchema.statics.getByCategory = function(category, limit = 20) {
  return this.find({
    isHidden: false,
    category
  })
  .sort({ isPinned: -1, lastActivityAt: -1 })
  .limit(limit)
  .populate('authorId', 'name');
};

// Static method to search posts
forumPostSchema.statics.searchPosts = function(query, limit = 20) {
  return this.find({
    $text: { $search: query },
    isHidden: false
  })
  .sort({ score: { $meta: 'textScore' } })
  .limit(limit)
  .populate('authorId', 'name');
};

const ForumPost = mongoose.model('ForumPost', forumPostSchema);

export default ForumPost;
