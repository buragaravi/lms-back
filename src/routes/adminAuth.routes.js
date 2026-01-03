import express from 'express';
import adminAuthController from '../controllers/adminAuth.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * @swagger
 * /api/auth/admin/login:
 *   post:
 *     summary: Login admin
 *     tags: [Admin Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - usernameOrEmail
 *               - password
 *             properties:
 *               usernameOrEmail:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post('/login', adminAuthController.login.bind(adminAuthController));

/**
 * Get current admin
 */
router.get('/me', authMiddleware.verifyToken.bind(authMiddleware), adminAuthController.getMe.bind(adminAuthController));


export default router;
