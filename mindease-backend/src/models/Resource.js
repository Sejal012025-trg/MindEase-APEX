/**
 * Resource Model
 * Stores mental health resources, articles, and self-help content
 */

import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a title'],
      trim: true,
      maxlength: [200, 'Title cannot be more than 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      maxlength: [1000, 'Description cannot be more than 1000 characters'],
    },
    content: {
      type: String,
      default: '',
    },
    link: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['article', 'exercise', 'tip', 'meditation', 'breathing', 'video', 'audio'],
      default: 'article',
    },
    emotionTag: {
      type: [String],
      default: [],
      index: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    readTime: {
      type: Number, // in minutes
      default: 5,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient searching
resourceSchema.index({ category: 1, emotionTag: 1 });

const Resource = mongoose.model('Resource', resourceSchema);

export default Resource;
