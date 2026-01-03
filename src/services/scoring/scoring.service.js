import {
  SCORING_WEIGHTS,
  PLAGIARISM_PENALTY_MAX,
} from '../../config/constants.js';
import logger from '../../utils/logger.js';

/**
 * Scoring Service
 * Calculates final scores from review and plagiarism data
 */
class ScoringService {
  /**
   * Calculate final score from review and plagiarism
   * @param {Object} review - Review data from LLM
   * @param {Object} plagiarism - Plagiarism detection result
   * @returns {number} - Final score (0-100)
   */
  calculateFinalScore(review, plagiarism, execution = null) {
    try {
      // Calculate quality score (average of breakdown)
      const quality = this.calculateQualityScore(review.breakdown);

      // Base Score Weights (Adjusted)
      // If code doesn't work, max score is lower?
      // Let's say: 
      // Execution: 40%
      // Quality: 40%
      // Plagiarism: Penalty

      let weightedScore = 0;

      if (execution) {
        // New Scoring Logic with Execution
        const executionScore = execution.score || 0;

        // Quality contributes 50%, Execution 50%
        // But we keep the breakdown weights for Quality
        const qualityWeight = 0.5;
        const executionWeight = 0.5;

        weightedScore = (quality * qualityWeight) + (executionScore * executionWeight);
      } else {
        // Fallback legacy scoring
        weightedScore =
          quality * SCORING_WEIGHTS.QUALITY +
          review.breakdown.readability * SCORING_WEIGHTS.READABILITY +
          review.breakdown.cleanliness * SCORING_WEIGHTS.CLEANLINESS +
          review.breakdown.optimization * SCORING_WEIGHTS.OPTIMIZATION;
      }

      // Apply plagiarism penalty
      const penalty = this.calculatePlagiarismPenalty(plagiarism.score);
      const finalScore = Math.max(0, weightedScore - penalty);

      return Math.round(finalScore);
    } catch (error) {
      logger.error('Score calculation failed:', error);
      return 0;
    }
  }

  /**
   * Calculate quality score from breakdown
   * @param {Object} breakdown - Review breakdown
   * @returns {number} - Quality score (0-100)
   */
  calculateQualityScore(breakdown) {
    if (!breakdown) {
      return 75; // Default
    }

    // Average of logic and other correctness indicators
    const scores = [
      breakdown.logic || 75,
      breakdown.optimization || 75,
    ];

    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }

  /**
   * Calculate plagiarism penalty
   * @param {number} plagiarismScore - Plagiarism score (0-100)
   * @returns {number} - Penalty amount (0 to PLAGIARISM_PENALTY_MAX)
   */
  calculatePlagiarismPenalty(plagiarismScore) {
    if (!plagiarismScore || plagiarismScore < 20) {
      return 0; // No penalty for clean code
    }

    // Linear penalty scaling
    // 20% plagiarism = 10% penalty
    // 50% plagiarism = 25% penalty
    // 100% plagiarism = 30% penalty (max)
    const penalty = (plagiarismScore / 100) * PLAGIARISM_PENALTY_MAX;
    return Math.min(penalty, PLAGIARISM_PENALTY_MAX);
  }

  /**
   * Get score category
   * @param {number} score - Final score
   * @returns {string} - Category ('excellent' | 'good' | 'average' | 'poor')
   */
  getScoreCategory(score) {
    if (score >= 90) {
      return 'excellent';
    } else if (score >= 75) {
      return 'good';
    } else if (score >= 60) {
      return 'average';
    } else {
      return 'poor';
    }
  }

  /**
   * Validate review data
   * @param {Object} review - Review data
   * @returns {boolean} - True if valid
   */
  validateReview(review) {
    if (!review || !review.breakdown) {
      return false;
    }

    const required = ['readability', 'optimization', 'cleanliness', 'logic'];
    return required.every(key =>
      typeof review.breakdown[key] === 'number' &&
      review.breakdown[key] >= 0 &&
      review.breakdown[key] <= 100
    );
  }
}

export default ScoringService;

