import SubmissionRepository from '../../repositories/submission.repository.js';
import TaskRepository from '../../repositories/task.repository.js';
import FingerprintRepository from '../../repositories/fingerprint.repository.js';
import UserRepository from '../../repositories/user.repository.js';
import LLMService from './llm.service.js';
import PlagiarismService from '../plagiarism/plagiarism.service.js';
import FingerprintService from '../plagiarism/fingerprint.service.js';
import ScoringService from '../scoring/scoring.service.js';
import XPService from '../scoring/xp.service.js';
import ExecutionService from '../execution/execution.service.js';
import queueService from '../queue/queue.service.js';
import logger from '../../utils/logger.js';

/**
 * Review Service
 * Main orchestrator for code review workflow
 */
class ReviewService {
  constructor() {
    this.submissionRepository = new SubmissionRepository();
    this.taskRepository = new TaskRepository();
    this.fingerprintRepository = new FingerprintRepository();
    this.userRepository = new UserRepository();
    this.llmService = new LLMService();
    this.plagiarismService = new PlagiarismService();
    this.fingerprintService = new FingerprintService();
    this.scoringService = new ScoringService();
    this.xpService = new XPService();
    this.executionService = new ExecutionService();

    // Register queue handler
    queueService.registerHandler('submission:review', this.processSubmission.bind(this));
  }

  /**
   * Submit code for review (Async)
   * @param {Object} submissionData - Submission data
   * @returns {Promise<Object>} - Initial submission object
   */
  async submitForReview(submissionData) {
    const { userId, taskId, code, language } = submissionData;

    try {
      logger.info(`Queuing review for submission: user=${userId}, task=${taskId}`);

      // 1. Create submission (queued)
      const submission = await this.submissionRepository.create({
        userId,
        taskId,
        code,
        language: language.toLowerCase(),
        status: 'queued',
      });

      // 2. Add to queue
      queueService.addJob('submission:review', {
        submissionId: submission._id,
      });

      return submission;
    } catch (error) {
      logger.error('Failed to queue submission:', error);
      throw error;
    }
  }

  /**
   * Process submission (Worker Method)
   * @param {Object} job - Job data
   */
  async processSubmission(job) {
    const { submissionId } = job.data;
    let submission = null;

    try {
      logger.info(`Processing submission: ${submissionId}`);

      // 1. Get submission
      submission = await this.submissionRepository.findById(submissionId);
      if (!submission) {
        throw new Error('Submission not found');
      }

      // Update status to processing
      await this.submissionRepository.updateStatus(submission._id, 'processing');

      // 2. Get Task (for XP and Test Cases)
      const task = await this.taskRepository.findById(submission.taskId);
      if (!task) {
        throw new Error('Task not found');
      }

      const { code, language } = submission;

      // 3. Execution (NEW)
      let executionResult = { passed: false, score: 0, results: [], error: null };
      if (task.testCases && task.testCases.length > 0) {
        logger.debug(`Executing code for submission ${submission._id}`);
        executionResult = await this.executionService.execute(code, language, task.testCases);
      } else {
        logger.warn(`No test cases for task ${task._id}, skipping execution`);
      }

      // 4. Create fingerprint
      const fingerprintData = this.fingerprintService.createFingerprint(code, language);
      await this.fingerprintRepository.createForSubmission(submission._id, fingerprintData);

      // 5. Detect plagiarism
      const plagiarism = await this.plagiarismService.detect(
        code,
        language,
        submission._id
      );

      // 6. Generate LLM review
      const review = await this.llmService.generateReview(code, language, executionResult);

      // 7. Calculate final score (Updated Logic)
      // If functionality fails, score is capped? 
      // For now, let's just average them or specific logic
      // We will let scoring service handle it, passing execution result
      const finalScore = this.scoringService.calculateFinalScore(review, plagiarism, executionResult);

      // 8. Calculate XP
      const baseXPReward = task.getAdjustedXPReward();
      const xpEarned = this.xpService.calculateXP(finalScore, baseXPReward);

      // 9. Update submission
      const updatedSubmission = await this.submissionRepository.update(
        submission._id,
        {
          review,
          plagiarism,
          execution: executionResult,
          finalScore,
          xpEarned,
          status: 'completed'
        }
      );

      // 10. Award XP to user
      await this.userRepository.updateXP(submission.userId, xpEarned);

      logger.info(`Review completed for submission: ${submission._id}, score: ${finalScore}`);
      return updatedSubmission;

    } catch (error) {
      logger.error(`Submission processing failed for ${submissionId}:`, error);

      if (submission) {
        await this.submissionRepository.updateStatus(submission._id, 'failed');
      }

      throw error;
    }
  }

  /**
   * Get submission review
   * @param {string|ObjectId} submissionId - Submission ID
   * @returns {Promise<Object>} - Submission with review
   */
  async getReview(submissionId) {
    try {
      const submission = await this.submissionRepository.findById(submissionId, {
        populate: [
          { path: 'userId', select: 'username email' },
          { path: 'taskId', select: 'title difficulty language' },
        ],
      });

      if (!submission) {
        throw new Error('Submission not found');
      }

      return submission;
    } catch (error) {
      logger.error('Failed to get review:', error);
      throw error;
    }
  }

  /**
   * Get user submissions
   * @param {string|ObjectId} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} - Array of submissions
   */
  async getUserSubmissions(userId, options = {}) {
    try {
      return await this.submissionRepository.findByUserId(userId, options);
    } catch (error) {
      logger.error('Failed to get user submissions:', error);
      throw error;
    }
  }
}

export default ReviewService;

