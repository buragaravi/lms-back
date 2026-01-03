import express from 'express';
import authRoutes from './auth.routes.js';
import taskRoutes from './task.routes.js';
import submissionRoutes from './submission.routes.js';
import userRoutes from './user.routes.js';
import adminRoutes from './admin.routes.js';
import aiRoutes from './ai.routes.js';

const router = express.Router();

/**
 * API Routes
 * All routes are prefixed with /api
 */

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

// Route modules
router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);
router.use('/submissions', submissionRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);
router.use('/ai', aiRoutes);

export default router;

