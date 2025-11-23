import ForumPost from '../models/ForumPost.js';

// @desc    Create a new forum post
// @route   POST /api/forum/posts
// @access  Private
export const createPost = async (req, res, next) => {
  try {
    const { title, content, emotionTag, category, isAnonymous } = req.body;
    
    const post = await ForumPost.create({
      authorId: req.user._id,
      title,
      content,
      emotionTag,
      category,
      isAnonymous: isAnonymous || false
    });
    
    // Populate author if not anonymous
    if (!post.isAnonymous) {
      await post.populate('authorId', 'name');
    }
    
    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      post
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all forum posts with filters
// @route   GET /api/forum/posts
// @access  Public
export const getPosts = async (req, res, next) => {
  try {
    const {
      category,
      emotionTag,
      sortBy = 'recent',
      limit = 20,
      page = 1
    } = req.query;
    
    const filter = { isHidden: false };
    
    if (category) {
      filter.category = category;
    }
    
    if (emotionTag) {
      filter.emotionTag = emotionTag;
    }
    
    let sort = {};
    switch (sortBy) {
      case 'trending':
        sort = { lastActivityAt: -1, upvotes: -1 };
        break;
      case 'popular':
        sort = { upvotes: -1, views: -1 };
        break;
      case 'recent':
      default:
        sort = { createdAt: -1 };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const posts = await ForumPost.find(filter)
      .populate('authorId', 'name')
      .select('-replies.upvotedBy -upvotedBy')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await ForumPost.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: posts.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      posts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get trending posts
// @route   GET /api/forum/posts/trending
// @access  Public
export const getTrendingPosts = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;
    
    const posts = await ForumPost.getTrending(parseInt(limit));
    
    res.status(200).json({
      success: true,
      count: posts.length,
      posts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get posts by emotion
// @route   GET /api/forum/posts/emotion/:emotion
// @access  Public
export const getPostsByEmotion = async (req, res, next) => {
  try {
    const { emotion } = req.params;
    const { limit = 20 } = req.query;
    
    const posts = await ForumPost.getByEmotion(emotion, parseInt(limit));
    
    res.status(200).json({
      success: true,
      emotion,
      count: posts.length,
      posts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get posts by category
// @route   GET /api/forum/posts/category/:category
// @access  Public
export const getPostsByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;
    const { limit = 20 } = req.query;
    
    const posts = await ForumPost.getByCategory(category, parseInt(limit));
    
    res.status(200).json({
      success: true,
      category,
      count: posts.length,
      posts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search posts
// @route   GET /api/forum/posts/search
// @access  Public
export const searchPosts = async (req, res, next) => {
  try {
    const { q, limit = 20 } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }
    
    const posts = await ForumPost.searchPosts(q, parseInt(limit));
    
    res.status(200).json({
      success: true,
      query: q,
      count: posts.length,
      posts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single post by ID
// @route   GET /api/forum/posts/:id
// @access  Public
export const getPost = async (req, res, next) => {
  try {
    const post = await ForumPost.findById(req.params.id)
      .populate('authorId', 'name')
      .populate('replies.authorId', 'name');
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    if (post.isHidden) {
      return res.status(403).json({
        success: false,
        message: 'This post has been hidden by moderators'
      });
    }
    
    // Increment views (if user is logged in, track unique views)
    if (req.user) {
      await post.incrementViews(req.user._id);
    } else {
      post.views += 1;
      await post.save();
    }
    
    res.status(200).json({
      success: true,
      post
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a reply to a post
// @route   POST /api/forum/posts/:id/replies
// @access  Private
export const addReply = async (req, res, next) => {
  try {
    const { content, isAnonymous } = req.body;
    
    const post = await ForumPost.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    if (post.isHidden) {
      return res.status(403).json({
        success: false,
        message: 'Cannot reply to a hidden post'
      });
    }
    
    await post.addReply({
      authorId: req.user._id,
      content,
      isAnonymous: isAnonymous || false
    });
    
    // Populate the post with author details
    await post.populate('authorId', 'name');
    await post.populate('replies.authorId', 'name');
    
    res.status(201).json({
      success: true,
      message: 'Reply added successfully',
      post
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upvote a post
// @route   PUT /api/forum/posts/:id/upvote
// @access  Private
export const upvotePost = async (req, res, next) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    await post.upvotePost(req.user._id);
    
    res.status(200).json({
      success: true,
      message: 'Post upvoted successfully',
      upvotes: post.upvotes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upvote a reply
// @route   PUT /api/forum/posts/:id/replies/:replyId/upvote
// @access  Private
export const upvoteReply = async (req, res, next) => {
  try {
    const { id, replyId } = req.params;
    
    const post = await ForumPost.findById(id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    await post.upvoteReply(replyId, req.user._id);
    
    res.status(200).json({
      success: true,
      message: 'Reply upvoted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a post
// @route   PUT /api/forum/posts/:id
// @access  Private
export const updatePost = async (req, res, next) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    // Check authorization
    if (post.authorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this post'
      });
    }
    
    const { title, content, emotionTag, category } = req.body;
    
    if (title) post.title = title;
    if (content) post.content = content;
    if (emotionTag) post.emotionTag = emotionTag;
    if (category) post.category = category;
    
    post.isEdited = true;
    post.editedAt = Date.now();
    
    await post.save();
    
    res.status(200).json({
      success: true,
      message: 'Post updated successfully',
      post
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a post
// @route   DELETE /api/forum/posts/:id
// @access  Private
export const deletePost = async (req, res, next) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    // Check authorization (user can only delete their own posts)
    if (post.authorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this post'
      });
    }
    
    await post.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Hide a post (Moderator)
// @route   PUT /api/forum/posts/:id/hide
// @access  Private/Admin
export const hidePost = async (req, res, next) => {
  try {
    const { reason } = req.body;
    
    const post = await ForumPost.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    await post.hidePost(reason);
    
    res.status(200).json({
      success: true,
      message: 'Post hidden successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Hide a reply (Moderator)
// @route   PUT /api/forum/posts/:id/replies/:replyId/hide
// @access  Private/Admin
export const hideReply = async (req, res, next) => {
  try {
    const { id, replyId } = req.params;
    const { reason } = req.body;
    
    const post = await ForumPost.findById(id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    await post.hideReply(replyId, reason);
    
    res.status(200).json({
      success: true,
      message: 'Reply hidden successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's posts
// @route   GET /api/forum/posts/user/my-posts
// @access  Private
export const getUserPosts = async (req, res, next) => {
  try {
    const { limit = 20 } = req.query;
    
    const posts = await ForumPost.find({ authorId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      count: posts.length,
      posts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get forum statistics
// @route   GET /api/forum/stats
// @access  Private/Admin
export const getForumStats = async (req, res, next) => {
  try {
    const totalPosts = await ForumPost.countDocuments({ isHidden: false });
    const totalHiddenPosts = await ForumPost.countDocuments({ isHidden: true });
    
    // Get posts by category
    const categoryStats = await ForumPost.aggregate([
      {
        $match: { isHidden: false }
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);
    
    // Get posts by emotion
    const emotionStats = await ForumPost.aggregate([
      {
        $match: { isHidden: false }
      },
      {
        $unwind: '$emotionTag'
      },
      {
        $group: {
          _id: '$emotionTag',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);
    
    // Get total replies
    const replyStats = await ForumPost.aggregate([
      {
        $match: { isHidden: false }
      },
      {
        $group: {
          _id: null,
          totalReplies: { $sum: '$replyCount' },
          totalViews: { $sum: '$views' },
          totalUpvotes: { $sum: '$upvotes' }
        }
      }
    ]);
    
    res.status(200).json({
      success: true,
      stats: {
        totalPosts,
        totalHiddenPosts,
        byCategory: categoryStats,
        byEmotion: emotionStats,
        engagement: replyStats.length > 0 ? replyStats[0] : { totalReplies: 0, totalViews: 0, totalUpvotes: 0 }
      }
    });
  } catch (error) {
    next(error);
  }
};
