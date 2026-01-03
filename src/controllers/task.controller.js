import TaskRepository from '../repositories/task.repository.js';
import { HTTP_STATUS } from '../config/constants.js';
import logger from '../utils/logger.js';

/**
 * Task Controller
 * Handles task-related requests
 */
class TaskController {
  constructor() {
    this.taskRepository = new TaskRepository();
  }

  /**
   * Get all tasks
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async getAllTasks(req, res, next) {
    try {
      const { language, difficulty, page, limit, includeInactive } = req.query;

      const filters = {};
      if (language) filters.language = language.toLowerCase();
      if (difficulty) filters.difficulty = difficulty.toLowerCase();
      
      // For admin users, allow viewing inactive tasks
      if (req.user?.role === 'admin' && includeInactive === 'true') {
        // Don't filter by isActive for admin
      } else if (req.user?.role !== 'admin') {
        // Regular users only see active tasks (handled in repository)
      }

      const pageNum = parseInt(page) || 1;
      const limitNum = parseInt(limit) || 10;

      const result = await this.taskRepository.findWithPagination(
        filters,
        pageNum,
        limitNum,
        req.user?.role === 'admin' && includeInactive === 'true'
      );

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get single task
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async getTask(req, res, next) {
    try {
      const { id } = req.params;

      const task = await this.taskRepository.findById(id);

      if (!task) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: 'Task not found',
        });
      }

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create new task (admin only)
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async createTask(req, res, next) {
    try {
      const taskData = req.body;

      const task = await this.taskRepository.create(taskData);

      logger.info(`Task created: ${task.title} (${task._id}) by ${req.user.username}`);

      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        message: 'Task created successfully',
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update task (admin only)
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async updateTask(req, res, next) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const task = await this.taskRepository.update(id, updateData);

      if (!task) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: 'Task not found',
        });
      }

      logger.info(`Task updated: ${task.title} (${task._id}) by ${req.user.username}`);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'Task updated successfully',
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete task (admin only)
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async deleteTask(req, res, next) {
    try {
      const { id } = req.params;

      const task = await this.taskRepository.delete(id);

      if (!task) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: 'Task not found',
        });
      }

      logger.info(`Task deleted: ${task.title} (${task._id}) by ${req.user.username}`);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'Task deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

const taskController = new TaskController();
export default taskController;

