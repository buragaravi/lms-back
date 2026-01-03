import UserRepository from '../../repositories/user.repository.js';
import SubmissionRepository from '../../repositories/submission.repository.js';
import XPService from '../scoring/xp.service.js';
import logger from '../../utils/logger.js';

/**
 * User Service
 * Handles user-related business logic
 */
class UserService {
  constructor() {
    this.userRepository = new UserRepository();
    this.submissionRepository = new SubmissionRepository();
    this.xpService = new XPService();
  }

  /**
   * Get user profile
   * @param {string|ObjectId} userId - User ID
   * @returns {Promise<Object>} - User profile
   */
  async getProfile(userId) {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      return user;
    } catch (error) {
      logger.error('Failed to get user profile:', error);
      throw error;
    }
  }

  /**
   * Get user progress (XP, level, badges, statistics)
   * @param {string|ObjectId} userId - User ID
   * @returns {Promise<Object>} - User progress data
   */
  async getProgress(userId) {
    try {
      const [user, statistics] = await Promise.all([
        this.userRepository.findById(userId),
        this.submissionRepository.getUserStatistics(userId),
      ]);

      if (!user) {
        throw new Error('User not found');
      }

      const progress = this.xpService.calculateProgress(user.xp, user.level);

      return {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          xp: user.xp,
          level: user.level,
          badges: user.badges,
        },
        progress,
        statistics,
      };
    } catch (error) {
      logger.error('Failed to get user progress:', error);
      throw error;
    }
  }

  /**
   * Get leaderboard
   * @param {number} limit - Number of users to return
   * @returns {Promise<Array>} - Leaderboard data
   */
  async getLeaderboard(limit = 10) {
    try {
      const users = await this.userRepository.getLeaderboard(limit);
      return users.map((user, index) => ({
        rank: index + 1,
        username: user.username,
        xp: user.xp,
        level: user.level,
        badges: user.badges,
      }));
    } catch (error) {
      logger.error('Failed to get leaderboard:', error);
      throw error;
    }
  }
}

export default UserService;

