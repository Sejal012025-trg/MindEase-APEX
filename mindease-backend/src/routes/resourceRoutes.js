/**
 * Resource Routes
 */

import express from 'express';
import {
  getResources,
  getResource,
  createResource,
  seedResources,
} from '../controllers/resourceController.js';

const router = express.Router();

// Public routes
router.get('/', getResources);
router.get('/:id', getResource);

// Seed route (should be protected in production)
router.post('/seed', seedResources);

// Admin route (for future use)
router.post('/', createResource);

export default router;
