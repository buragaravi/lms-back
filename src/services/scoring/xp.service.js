import { XP_MULTIPLIERS } from '../../config/constants.js';
import logger from '../../utils/logger.js';

/**
 * XP Service
 * Handles XP calculation and awarding
 */
class XPService {
  /**
   * Calculate XP earned based on final score and base reward
   * @param {number} finalScore - Final score (0-100)
   * @param {number} baseXPReward - Base XP reward from task
   * @returns {number} - XP earned
   */
  calculateXP(finalScore, baseXPReward) {
    try {
      const multiplier = this.getMultiplier(finalScore);
      const xpEarned = Math.round(baseXPReward * multiplier);
      
      logger.debug(`XP calculation: score=${finalScore}, base=${baseXPReward}, multiplier=${multiplier}, earned=${xpEarned}`);
      
      return Math.max(0, xpEarned); // Ensure non-negative
    } catch (error) {
      logger.error('XP calculation failed:', error);
      return 0;
    }
  }

  /**
   * Get XP multiplier based on score
   * @param {number} score - Final score
   * @returns {number} - Multiplier
   */
  getMultiplier(score) {
    if (score >= 90) {
      return XP_MULTIPLIERS.EXCELLENT;
    } else if (score >= 75) {
      return XP_MULTIPLIERS.GOOD;
    } else if (score >= 60) {
      return XP_MULTIPLIERS.AVERAGE;
    } else {
      return XP_MULTIPLIERS.POOR;
    }
  }

  /**
   * Calculate level from XP
   * @param {number} xp - Total XP
   * @returns {number} - Level
   */
  calculateLevel(xp) {
    // Simple formula: level = floor(xp / 1000) + 1
    return Math.floor(xp / 1000) + 1;
  }

  /**
   * Calculate XP needed for next level
   * @param {number} currentLevel - Current level
   * @returns {number} - XP needed
   */
  calculateXPForNextLevel(currentLevel) {
    return currentLevel * 1000;
  }

  /**
   * Calculate XP progress to next level
   * @param {number} currentXP - Current XP
   * @param {number} currentLevel - Current level
   * @returns {Object} - Progress data
   */
  calculateProgress(currentXP, currentLevel) {
    const xpForCurrentLevel = (currentLevel - 1) * 1000;
    const xpForNextLevel = currentLevel * 1000;
    const xpInCurrentLevel = currentXP - xpForCurrentLevel;
    const xpNeeded = xpForNextLevel - xpForCurrentLevel;
    const progress = (xpInCurrentLevel / xpNeeded) * 100;

    return {
      currentXP,
      currentLevel,
      xpInCurrentLevel,
      xpNeeded,
      progress: Math.min(100, Math.max(0, progress)),
    };
  }
}

export default XPService;

