import BaseRepository from './base.repository.js';
import User from '../models/User.model.js';

/**
 * User Repository
 * Handles all user-related database operations
 */
class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  /**
   * Find user by email
   * @param {string} email - User email
   * @param {Object} options - Query options
   * @returns {Promise<Object|null>} - User document or null
   */
  async findByEmail(email, options = {}) {
    try {
      let query = this.model.findOne({ email });

      if (options.withPassword) {
        query = query.select('+passwordHash');
      }

      if (options.populate) {
        query = query.populate(options.populate);
      }

      return await query.exec();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find user by username
   * @param {string} username - Username
   * @param {Object} options - Query options
   * @returns {Promise<Object|null>} - User document or null
   */
  async findByUsername(username, options = {}) {
    try {
      let query = this.model.findOne({ username });

      if (options.withPassword) {
        query = query.select('+passwordHash');
      }

      if (options.populate) {
        query = query.populate(options.populate);
      }

      return await query.exec();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find user by email or username
   * @param {string} identifier - Email or username
   * @param {Object} options - Query options
   * @returns {Promise<Object|null>} - User document or null
   */
  async findByEmailOrUsername(identifier, options = {}) {
    try {
      let query = this.model.findOne({
        $or: [
          { email: identifier },
          { username: identifier },
        ],
      });

      if (options.withPassword) {
        query = query.select('+passwordHash');
      }

      if (options.populate) {
        query = query.populate(options.populate);
      }

      return await query.exec();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update user XP
   * @param {string|ObjectId} userId - User ID
   * @param {number} xpAmount - XP amount to add
   * @returns {Promise<Object|null>} - Updated user document
   */
  async updateXP(userId, xpAmount) {
    try {
      const user = await this.findById(userId);
      if (!user) {
        return null;
      }

      // Use the model method to add XP (handles level calculation)
      await user.addXP(xpAmount);
      return user;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update user level
   * @param {string|ObjectId} userId - User ID
   * @param {number} level - New level
   * @returns {Promise<Object|null>} - Updated user document
   */
  async updateLevel(userId, level) {
    try {
      return await this.update(userId, { level }, { new: true });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Add badge to user
   * @param {string|ObjectId} userId - User ID
   * @param {string} badgeName - Badge name
   * @returns {Promise<Object|null>} - Updated user document
   */
  async addBadge(userId, badgeName) {
    try {
      const user = await this.findById(userId);
      if (!user) {
        return null;
      }

      await user.addBadge(badgeName);
      return user;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get leaderboard (top users by XP)
   * @param {number} limit - Number of users to return
   * @returns {Promise<Array>} - Array of user documents
   */
  async getLeaderboard(limit = 10) {
    try {
      return await this.findAll(
        {},
        {
          sort: { xp: -1 },
          limit,
          select: 'username email xp level badges',
        }
      );
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if email exists
   * @param {string} email - Email to check
   * @returns {Promise<boolean>} - True if exists
   */
  async emailExists(email) {
    try {
      return await this.exists({ email });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if username exists
   * @param {string} username - Username to check
   * @returns {Promise<boolean>} - True if exists
   */
  async usernameExists(username) {
    try {
      return await this.exists({ username });
    } catch (error) {
      throw error;
    }
  }
}

export default UserRepository;

