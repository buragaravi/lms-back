import SubmissionRepository from '../../repositories/submission.repository.js';
import UserRepository from '../../repositories/user.repository.js';
import TaskRepository from '../../repositories/task.repository.js';
import logger from '../../utils/logger.js';

/**
 * Analytics Service
 * Provides analytics and reporting data for admin dashboard
 */
class AnalyticsService {
  constructor() {
    this.submissionRepository = new SubmissionRepository();
    this.userRepository = new UserRepository();
    this.taskRepository = new TaskRepository();
  }

  /**
   * Get platform statistics
   * @returns {Promise<Object>} - Platform stats
   */
  async getPlatformStats() {
    try {
      const [totalUsers, totalTasks, totalSubmissions, activeUsers] = await Promise.all([
        this.userRepository.count(),
        this.taskRepository.count(),
        this.submissionRepository.count(),
        this.userRepository.count({ xp: { $gt: 0 } }),
      ]);

      return {
        totalUsers,
        totalTasks,
        totalSubmissions,
        activeUsers,
        inactiveUsers: totalUsers - activeUsers,
      };
    } catch (error) {
      logger.error('Failed to get platform stats:', error);
      throw error;
    }
  }

  /**
   * Get user statistics
   * @returns {Promise<Object>} - User statistics
   */
  async getUserStatistics() {
    try {
      const users = await this.userRepository.findAll({}, {
        select: 'username email xp level badges createdAt',
        sort: { xp: -1 },
      });

      const stats = {
        total: users.length,
        totalXP: users.reduce((sum, user) => sum + (user.xp || 0), 0),
        averageXP: 0,
        averageLevel: 0,
        topUsers: users.slice(0, 10),
        levelDistribution: {},
        xpDistribution: {
          low: 0,      // 0-500
          medium: 0,  // 501-2000
          high: 0,    // 2001-5000
          veryHigh: 0, // 5000+
        },
      };

      if (users.length > 0) {
        stats.averageXP = Math.round(stats.totalXP / users.length);
        stats.averageLevel = Math.round(
          users.reduce((sum, user) => sum + (user.level || 1), 0) / users.length
        );

        // Level distribution
        users.forEach(user => {
          const level = user.level || 1;
          stats.levelDistribution[level] = (stats.levelDistribution[level] || 0) + 1;
        });

        // XP distribution
        users.forEach(user => {
          const xp = user.xp || 0;
          if (xp <= 500) stats.xpDistribution.low++;
          else if (xp <= 2000) stats.xpDistribution.medium++;
          else if (xp <= 5000) stats.xpDistribution.high++;
          else stats.xpDistribution.veryHigh++;
        });
      }

      return stats;
    } catch (error) {
      logger.error('Failed to get user statistics:', error);
      throw error;
    }
  }

  /**
   * Get submission statistics
   * @returns {Promise<Object>} - Submission statistics
   */
  async getSubmissionStatistics() {
    try {
      const [total, completed, pending, failed] = await Promise.all([
        this.submissionRepository.count(),
        this.submissionRepository.count({ status: 'completed' }),
        this.submissionRepository.count({ status: 'pending' }),
        this.submissionRepository.count({ status: 'failed' }),
      ]);

      // Get average score
      const submissions = await this.submissionRepository.findAll(
        { status: 'completed', finalScore: { $exists: true } },
        { select: 'finalScore' }
      );

      const averageScore = submissions.length > 0
        ? Math.round(
            submissions.reduce((sum, s) => sum + (s.finalScore || 0), 0) / submissions.length
          )
        : 0;

      // Score distribution
      const scoreDistribution = {
        excellent: 0, // >= 90
        good: 0,     // 75-89
        average: 0,  // 60-74
        poor: 0,     // < 60
      };

      submissions.forEach(sub => {
        const score = sub.finalScore || 0;
        if (score >= 90) scoreDistribution.excellent++;
        else if (score >= 75) scoreDistribution.good++;
        else if (score >= 60) scoreDistribution.average++;
        else scoreDistribution.poor++;
      });

      // Language distribution
      const languageStats = await this.submissionRepository.model.aggregate([
        { $group: { _id: '$language', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]);

      return {
        total,
        completed,
        pending,
        failed,
        averageScore,
        scoreDistribution,
        languageDistribution: languageStats,
      };
    } catch (error) {
      logger.error('Failed to get submission statistics:', error);
      throw error;
    }
  }

  /**
   * Get activity trends (submissions over time)
   * @param {number} days - Number of days to analyze
   * @returns {Promise<Array>} - Activity data
   */
  async getActivityTrends(days = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const submissions = await this.submissionRepository.model.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]);

      return submissions.map(item => ({
        date: item._id,
        count: item.count,
      }));
    } catch (error) {
      logger.error('Failed to get activity trends:', error);
      throw error;
    }
  }

  /**
   * Get task statistics
   * @returns {Promise<Object>} - Task statistics
   */
  async getTaskStatistics() {
    try {
      const tasks = await this.taskRepository.findAll({}, {
        select: 'title language difficulty xpReward isActive',
      });

      const stats = {
        total: tasks.length,
        active: tasks.filter(t => t.isActive !== false).length,
        byLanguage: {},
        byDifficulty: {
          easy: 0,
          medium: 0,
          hard: 0,
        },
        totalXPReward: tasks.reduce((sum, t) => sum + (t.xpReward || 0), 0),
      };

      tasks.forEach(task => {
        // Language distribution
        const lang = task.language || 'unknown';
        stats.byLanguage[lang] = (stats.byLanguage[lang] || 0) + 1;

        // Difficulty distribution
        if (task.difficulty) {
          stats.byDifficulty[task.difficulty] = (stats.byDifficulty[task.difficulty] || 0) + 1;
        }
      });

      return stats;
    } catch (error) {
      logger.error('Failed to get task statistics:', error);
      throw error;
    }
  }

  /**
   * Get comprehensive analytics dashboard data
   * @returns {Promise<Object>} - Complete analytics data
   */
  async getDashboardAnalytics() {
    try {
      const [platformStats, userStats, submissionStats, taskStats, activityTrends] = await Promise.all([
        this.getPlatformStats(),
        this.getUserStatistics(),
        this.getSubmissionStatistics(),
        this.getTaskStatistics(),
        this.getActivityTrends(30),
      ]);

      return {
        platform: platformStats,
        users: userStats,
        submissions: submissionStats,
        tasks: taskStats,
        activityTrends,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      logger.error('Failed to get dashboard analytics:', error);
      throw error;
    }
  }
}

export default AnalyticsService;

