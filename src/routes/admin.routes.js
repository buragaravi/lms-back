import express from 'express';
import adminController from '../controllers/admin.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * All admin routes require authentication and admin role
 */
router.use(authMiddleware.verifyToken.bind(authMiddleware));
router.use(authMiddleware.requireAdmin.bind(authMiddleware));

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Get all users (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by username or email
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 */
router.get('/users', adminController.getAllUsers.bind(adminController));

/**
 * @swagger
 * /api/admin/users/{id}:
 *   get:
 *     summary: Get user activity (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User activity retrieved successfully
 */
router.get('/users/:userId/activity', adminController.getUserActivity.bind(adminController));

/**
 * @swagger
 * /api/admin/users/{id}:
 *   get:
 *     summary: Get user by ID (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get('/users/:id', adminController.getUserById.bind(adminController));

/**
 * @swagger
 * /api/admin/users/{id}:
 *   put:
 *     summary: Update user (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.put('/users/:id', adminController.updateUser.bind(adminController));

/**
 * @swagger
 * /api/admin/users/{id}:
 *   delete:
 *     summary: Delete user (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/users/:id', adminController.deleteUser.bind(adminController));

/**
 * @swagger
 * /api/admin/submissions:
 *   get:
 *     summary: Get all submissions (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get('/submissions', adminController.getAllSubmissions.bind(adminController));

/**
 * @swagger
 * /api/admin/analytics:
 *   get:
 *     summary: Get analytics dashboard data (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get('/analytics', adminController.getAnalytics.bind(adminController));

/**
 * @swagger
 * /api/admin/stats:
 *   get:
 *     summary: Get platform statistics (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get('/stats', adminController.getStats.bind(adminController));

export default router;

