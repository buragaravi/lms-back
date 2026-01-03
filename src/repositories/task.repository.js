import BaseRepository from './base.repository.js';
import Task from '../models/Task.model.js';

/**
 * Task Repository
 * Handles all task-related database operations
 */
class TaskRepository extends BaseRepository {
  constructor() {
    super(Task);
  }

  /**
   * Find tasks by language
   * @param {string} language - Programming language
   * @param {Object} options - Query options
   * @returns {Promise<Array>} - Array of task documents
   */
  async findByLanguage(language, options = {}) {
    try {
      const filters = {
        language: language.toLowerCase(),
        isActive: true,
        ...options.filters,
      };

      return await this.findAll(filters, {
        sort: { createdAt: -1 },
        ...options,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find tasks by difficulty
   * @param {string} difficulty - Task difficulty
   * @param {Object} options - Query options
   * @returns {Promise<Array>} - Array of task documents
   */
  async findByDifficulty(difficulty, options = {}) {
    try {
      const filters = {
        difficulty: difficulty.toLowerCase(),
        isActive: true,
        ...options.filters,
      };

      return await this.findAll(filters, {
        sort: { createdAt: -1 },
        ...options,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find tasks by language and difficulty
   * @param {string} language - Programming language
   * @param {string} difficulty - Task difficulty
   * @param {Object} options - Query options
   * @returns {Promise<Array>} - Array of task documents
   */
  async findByLanguageAndDifficulty(language, difficulty, options = {}) {
    try {
      const filters = {
        language: language.toLowerCase(),
        difficulty: difficulty.toLowerCase(),
        isActive: true,
        ...options.filters,
      };

      return await this.findAll(filters, {
        sort: { createdAt: -1 },
        ...options,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get active tasks only
   * @param {Object} options - Query options
   * @returns {Promise<Array>} - Array of active task documents
   */
  async findActive(options = {}) {
    try {
      return await this.findAll(
        { isActive: true },
        {
          sort: { createdAt: -1 },
          ...options,
        }
      );
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get tasks with pagination
   * @param {Object} filters - Query filters
   * @param {number} page - Page number (1-indexed)
   * @param {number} limit - Items per page
   * @param {boolean} includeInactive - Include inactive tasks (admin only)
   * @returns {Promise<Object>} - Object with tasks, total, page, pages
   */
  async findWithPagination(filters = {}, page = 1, limit = 10, includeInactive = false) {
    try {
      const skip = (page - 1) * limit;
      const queryFilters = { ...filters };
      
      // Only filter by isActive if not including inactive tasks
      if (!includeInactive) {
        queryFilters.isActive = true;
      }

      const [tasks, total] = await Promise.all([
        this.findAll(queryFilters, {
          sort: { createdAt: -1 },
          limit,
          skip,
        }),
        this.count(queryFilters),
      ]);

      return {
        tasks,
        pagination: {
          total,
          page,
          pages: Math.ceil(total / limit),
          limit,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Deactivate task
   * @param {string|ObjectId} taskId - Task ID
   * @returns {Promise<Object|null>} - Updated task document
   */
  async deactivate(taskId) {
    try {
      return await this.update(taskId, { isActive: false }, { new: true });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Activate task
   * @param {string|ObjectId} taskId - Task ID
   * @returns {Promise<Object|null>} - Updated task document
   */
  async activate(taskId) {
    try {
      return await this.update(taskId, { isActive: true }, { new: true });
    } catch (error) {
      throw error;
    }
  }
}

export default TaskRepository;

