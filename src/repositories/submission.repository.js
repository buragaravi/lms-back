import mongoose from 'mongoose';
import BaseRepository from './base.repository.js';
import Submission from '../models/Submission.model.js';

/**
 * Submission Repository
 * Handles all submission-related database operations
 */
class SubmissionRepository extends BaseRepository {
  constructor() {
    super(Submission);
  }

  /**
   * Find submissions by user ID
   * @param {string|ObjectId} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} - Array of submission documents
   */
  async findByUserId(userId, options = {}) {
    try {
      const filters = { userId };
      return await this.findAll(filters, {
        sort: { createdAt: -1 },
        populate: [
          { path: 'taskId', select: 'title difficulty language' },
        ],
        ...options,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find submissions by task ID
   * @param {string|ObjectId} taskId - Task ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} - Array of submission documents
   */
  async findByTaskId(taskId, options = {}) {
    try {
      const filters = { taskId };
      return await this.findAll(filters, {
        sort: { createdAt: -1 },
        populate: [
          { path: 'userId', select: 'username email' },
        ],
        ...options,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find submission by user and task
   * @param {string|ObjectId} userId - User ID
   * @param {string|ObjectId} taskId - Task ID
   * @param {Object} options - Query options
   * @returns {Promise<Object|null>} - Submission document or null
   */
  async findByUserAndTask(userId, taskId, options = {}) {
    try {
      return await this.findOne(
        { userId, taskId },
        {
          populate: [
            { path: 'taskId', select: 'title difficulty language' },
            { path: 'userId', select: 'username email' },
          ],
          ...options,
        }
      );
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find submissions with reviews (completed)
   * @param {Object} filters - Query filters
   * @param {Object} options - Query options
   * @returns {Promise<Array>} - Array of submission documents
   */
  async findWithReviews(filters = {}, options = {}) {
    try {
      const queryFilters = {
        ...filters,
        status: 'completed',
        'review.score': { $exists: true },
      };

      return await this.findAll(queryFilters, {
        sort: { createdAt: -1 },
        populate: [
          { path: 'taskId', select: 'title difficulty language' },
          { path: 'userId', select: 'username email' },
        ],
        ...options,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update submission review
   * @param {string|ObjectId} submissionId - Submission ID
   * @param {Object} reviewData - Review data
   * @returns {Promise<Object|null>} - Updated submission document
   */
  async updateReview(submissionId, reviewData) {
    try {
      const updateData = {
        review: reviewData.review,
        plagiarism: reviewData.plagiarism || {},
        finalScore: reviewData.finalScore,
        xpEarned: reviewData.xpEarned || 0,
        status: 'completed',
      };

      return await this.update(submissionId, updateData, { new: true });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update submission status
   * @param {string|ObjectId} submissionId - Submission ID
   * @param {string} status - New status
   * @returns {Promise<Object|null>} - Updated submission document
   */
  async updateStatus(submissionId, status) {
    try {
      return await this.update(submissionId, { status }, { new: true });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get user's best submission for a task
   * @param {string|ObjectId} userId - User ID
   * @param {string|ObjectId} taskId - Task ID
   * @returns {Promise<Object|null>} - Best submission document or null
   */
  async getBestSubmission(userId, taskId) {
    try {
      const submissions = await this.findAll(
        { userId, taskId, status: 'completed' },
        {
          sort: { finalScore: -1 },
          limit: 1,
          populate: [
            { path: 'taskId', select: 'title difficulty language' },
          ],
        }
      );

      return submissions.length > 0 ? submissions[0] : null;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get submission statistics for user
   * @param {string|ObjectId} userId - User ID
   * @returns {Promise<Object>} - Statistics object
   */
  async getUserStatistics(userId) {
    try {
      const [total, completed, averageScore] = await Promise.all([
        this.count({ userId }),
        this.count({ userId, status: 'completed' }),
        this.model.aggregate([
          { $match: { userId: new mongoose.Types.ObjectId(userId), status: 'completed' } },
          { $group: { _id: null, avgScore: { $avg: '$finalScore' } } },
        ]),
      ]);

      return {
        total,
        completed,
        pending: total - completed,
        averageScore: averageScore.length > 0 ? Math.round(averageScore[0].avgScore) : 0,
      };
    } catch (error) {
      throw error;
    }
  }
}

export default SubmissionRepository;

