import UserRepository from '../repositories/user.repository.js';
import SubmissionRepository from '../repositories/submission.repository.js';
import TaskRepository from '../repositories/task.repository.js';
import AnalyticsService from '../services/admin/analytics.service.js';
import { HTTP_STATUS } from '../config/constants.js';
import logger from '../utils/logger.js';

/**
 * Admin Controller
 * Handles admin-only operations
 */
class AdminController {
  constructor() {
    this.userRepository = new UserRepository();
    this.submissionRepository = new SubmissionRepository();
    this.taskRepository = new TaskRepository();
    this.analyticsService = new AnalyticsService();
  }

  /**
   * Get all users with statistics
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async getAllUsers(req, res, next) {
    try {
      const { page = 1, limit = 20, search, sortBy = 'xp', sortOrder = 'desc' } = req.query;

      const filters = {};
      if (search) {
        filters.$or = [
          { username: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ];
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);
      const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

      const [users, total] = await Promise.all([
        this.userRepository.findAll(filters, {
          sort,
          limit: parseInt(limit),
          skip,
          select: 'username email role xp level badges createdAt',
        }),
        this.userRepository.count(filters),
      ]);

      // Get statistics for each user
      const usersWithStats = await Promise.all(
        users.map(async (user) => {
          const stats = await this.submissionRepository.getUserStatistics(user._id);
          return {
            ...user.toObject(),
            statistics: stats,
          };
        })
      );

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          users: usersWithStats,
          pagination: {
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            limit: parseInt(limit),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user by ID
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async getUserById(req, res, next) {
    try {
      const { id } = req.params;
      const user = await this.userRepository.findById(id);

      if (!user) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: 'User not found',
        });
      }

      // Get additional stats
      const stats = await this.submissionRepository.getUserStatistics(user._id);
      const userWithStats = {
        ...user.toObject(),
        statistics: stats,
      };

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { user: userWithStats },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all submissions
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async getAllSubmissions(req, res, next) {
    try {
      const { page = 1, limit = 20, userId, taskId, status } = req.query;

      const filters = {};
      if (userId) filters.userId = userId;
      if (taskId) filters.taskId = taskId;
      if (status) filters.status = status;

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [submissions, total] = await Promise.all([
        this.submissionRepository.findAll(filters, {
          sort: { createdAt: -1 },
          limit: parseInt(limit),
          skip,
          populate: [
            { path: 'userId', select: 'username email' },
            { path: 'taskId', select: 'title difficulty language' },
          ],
        }),
        this.submissionRepository.count(filters),
      ]);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          submissions,
          pagination: {
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            limit: parseInt(limit),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get analytics dashboard data
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async getAnalytics(req, res, next) {
    try {
      const analytics = await this.analyticsService.getDashboardAnalytics();

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get platform statistics
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async getStats(req, res, next) {
    try {
      const stats = await this.analyticsService.getPlatformStats();

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user activity
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async getUserActivity(req, res, next) {
    try {
      const { userId } = req.params;
      const { limit = 50 } = req.query;

      const submissions = await this.submissionRepository.findAll(
        { userId },
        {
          sort: { createdAt: -1 },
          limit: parseInt(limit),
          populate: [
            { path: 'taskId', select: 'title difficulty language' },
          ],
        }
      );

      const user = await this.userRepository.findById(userId, {
        select: 'username email xp level badges createdAt',
      });

      if (!user) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: 'User not found',
        });
      }

      const stats = await this.submissionRepository.getUserStatistics(userId);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          user,
          statistics: stats,
          recentSubmissions: submissions,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete user (admin only)
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async deleteUser(req, res, next) {
    try {
      const { id } = req.params;

      const user = await this.userRepository.findById(id);
      if (!user) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: 'User not found',
        });
      }

      // Don't allow deleting admin users
      if (user.role === 'admin') {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          message: 'Cannot delete admin users',
        });
      }

      await this.userRepository.delete(id);

      logger.info(`User deleted by admin: ${user.username} (${user._id})`);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user (admin only)
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async updateUser(req, res, next) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Prevent changing own role
      if (updateData.role && id === req.user._id.toString()) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          message: 'Cannot change your own role',
        });
      }

      const user = await this.userRepository.update(id, updateData);

      if (!user) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: 'User not found',
        });
      }

      logger.info(`User updated by admin: ${user.username} (${user._id})`);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'User updated successfully',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }
}

const adminController = new AdminController();
export default adminController;

