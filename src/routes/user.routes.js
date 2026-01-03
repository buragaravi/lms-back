import express from 'express';
import UserService from '../services/user/user.service.js';
import authMiddleware from '../middleware/auth.middleware.js';
import { HTTP_STATUS } from '../config/constants.js';

const router = express.Router();
const userService = new UserService();

/**
 * @swagger
 * /api/users/{id}/progress:
 *   get:
 *     summary: Get user progress (XP, level, badges, statistics)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: User progress retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               data:
 *                 user:
 *                   id: 507f1f77bcf86cd799439011
 *                   username: johndoe
 *                   email: john@example.com
 *                   xp: 1500
 *                   level: 2
 *                   badges: [first-submission, perfect-score]
 *                 progress:
 *                   currentXP: 1500
 *                   currentLevel: 2
 *                   xpInCurrentLevel: 500
 *                   xpNeeded: 1000
 *                   progress: 50
 *                 statistics:
 *                   total: 10
 *                   completed: 8
 *                   pending: 2
 *                   averageScore: 85
 *       403:
 *         description: Access denied
 */
router.get(
  '/:id/progress',
  authMiddleware.verifyToken.bind(authMiddleware),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.userId;

      // Users can only view their own progress (unless admin)
      if (id !== userId.toString() && !req.user.isAdmin()) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          message: 'Access denied',
        });
      }

      const progress = await userService.getProgress(id);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: progress,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @swagger
 * /api/users/leaderboard:
 *   get:
 *     summary: Get leaderboard (top users by XP)
 *     tags: [Users]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of users to return
 *     responses:
 *       200:
 *         description: Leaderboard retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               data:
 *                 leaderboard:
 *                   - rank: 1
 *                     username: alice
 *                     xp: 5000
 *                     level: 5
 *                     badges: [expert, perfect-score]
 *                   - rank: 2
 *                     username: bob
 *                     xp: 3500
 *                     level: 4
 *                     badges: [advanced]
 */
router.get('/leaderboard', async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const leaderboard = await userService.getLeaderboard(limit);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { leaderboard },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
