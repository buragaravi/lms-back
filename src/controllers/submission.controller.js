import ReviewService from '../services/review/review.service.js';
import { HTTP_STATUS } from '../config/constants.js';
import logger from '../utils/logger.js';

/**
 * Submission Controller
 * Handles submission-related requests
 */
class SubmissionController {
  constructor() {
    this.reviewService = new ReviewService();
  }

  /**
   * Submit code for review
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async submitCode(req, res, next) {
    try {
      const { taskId, code, language } = req.body;
      const userId = req.userId;

      logger.info(`Code submission received: user=${userId}, task=${taskId}`);

      // Start review process
      // Start review process (Async)
      const submission = await this.reviewService.submitForReview({
        userId,
        taskId,
        code,
        language,
      });

      res.status(HTTP_STATUS.ACCEPTED).json({
        success: true,
        message: 'Code submitted and queued for review',
        data: {
          submissionId: submission._id,
          status: submission.status,
          // We return minimal info as review is pending
          submission,
        },
      });
    } catch (error) {
      logger.error('Submission failed:', error);
      next(error);
    }
  }

  /**
   * Get submission review
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async getSubmission(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.userId;

      const submission = await this.reviewService.getReview(id);

      // Check if user owns this submission or is admin
      const submissionUserId = submission.userId._id || submission.userId;
      if (submissionUserId.toString() !== userId.toString() && !req.user?.isAdmin?.()) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          message: 'Access denied',
        });
      }

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { submission },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user's submissions
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async getUserSubmissions(req, res, next) {
    try {
      const userId = req.userId;
      const { taskId } = req.query;

      const options = {};
      if (taskId) {
        options.filters = { taskId };
      }

      const submissions = await this.reviewService.getUserSubmissions(userId, options);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { submissions },
      });
    } catch (error) {
      next(error);
    }
  }
}

const submissionController = new SubmissionController();
export default submissionController;

