/**
 * Resource Controller
 * Handles mental health resources and self-help content
 */

import Resource from '../models/Resource.js';

// @desc    Get all resources with optional filtering
// @route   GET /api/resources
// @access  Public
export const getResources = async (req, res) => {
  try {
    const { emotion, category, limit } = req.query;

    // Build query
    let query = { isActive: true };

    if (emotion) {
      query.emotionTag = { $in: [emotion.toLowerCase()] };
    }

    if (category) {
      query.category = category;
    }

    // Execute query
    let resourceQuery = Resource.find(query).sort({ createdAt: -1 });

    if (limit) {
      resourceQuery = resourceQuery.limit(parseInt(limit));
    }

    const resources = await resourceQuery;

    res.status(200).json({
      success: true,
      count: resources.length,
      resources,
    });
  } catch (error) {
    console.error('Get resources error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching resources',
    });
  }
};

// @desc    Get single resource
// @route   GET /api/resources/:id
// @access  Public
export const getResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found',
      });
    }

    // Increment views
    resource.views += 1;
    await resource.save();

    res.status(200).json({
      success: true,
      resource,
    });
  } catch (error) {
    console.error('Get resource error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching resource',
    });
  }
};

// @desc    Create new resource (Admin only - for seeding)
// @route   POST /api/resources
// @access  Private
export const createResource = async (req, res) => {
  try {
    const resource = await Resource.create(req.body);

    res.status(201).json({
      success: true,
      resource,
    });
  } catch (error) {
    console.error('Create resource error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating resource',
    });
  }
};

// @desc    Seed resources from JSON file
// @route   POST /api/resources/seed
// @access  Public (should be protected in production)
export const seedResources = async (req, res) => {
  try {
    // Import resources data
    const { default: resourcesData } = await import('../data/resources.json', {
      assert: { type: 'json' }
    });

    // Clear existing resources
    await Resource.deleteMany({});

    // Insert new resources
    const resources = await Resource.insertMany(resourcesData);

    res.status(201).json({
      success: true,
      message: 'Resources seeded successfully',
      count: resources.length,
    });
  } catch (error) {
    console.error('Seed resources error:', error);
    res.status(500).json({
      success: false,
      message: 'Error seeding resources',
      error: error.message,
    });
  }
};
