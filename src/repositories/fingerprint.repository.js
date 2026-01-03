import BaseRepository from './base.repository.js';
import Fingerprint from '../models/Fingerprint.model.js';

/**
 * Fingerprint Repository
 * Handles all fingerprint-related database operations for plagiarism detection
 */
class FingerprintRepository extends BaseRepository {
  constructor() {
    super(Fingerprint);
  }

  /**
   * Find fingerprint by hash
   * @param {string} hash - Fingerprint hash
   * @param {string} language - Programming language
   * @returns {Promise<Array>} - Array of matching fingerprint documents
   */
  async findByHash(hash, language) {
    try {
      return await this.findAll({
        hash,
        language: language.toLowerCase(),
      }, {
        populate: [
          { path: 'submissionId', select: 'userId taskId code createdAt' },
        ],
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find fingerprint by submission ID
   * @param {string|ObjectId} submissionId - Submission ID
   * @returns {Promise<Object|null>} - Fingerprint document or null
   */
  async findBySubmissionId(submissionId) {
    try {
      return await this.findOne({ submissionId });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find similar fingerprints (exact hash match)
   * @param {string} hash - Fingerprint hash
   * @param {string} language - Programming language
   * @param {string|ObjectId} excludeSubmissionId - Submission ID to exclude
   * @returns {Promise<Array>} - Array of similar fingerprint documents
   */
  async findSimilar(hash, language, excludeSubmissionId = null) {
    try {
      const filters = {
        hash,
        language: language.toLowerCase(),
      };

      if (excludeSubmissionId) {
        filters.submissionId = { $ne: excludeSubmissionId };
      }

      return await this.findAll(filters, {
        populate: [
          {
            path: 'submissionId',
            select: 'userId taskId code createdAt',
            populate: {
              path: 'userId',
              select: 'username email',
            },
          },
        ],
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find fingerprints by structure hash (AST similarity)
   * @param {string} structureHash - Structure hash
   * @param {string} language - Programming language
   * @param {string|ObjectId} excludeSubmissionId - Submission ID to exclude
   * @returns {Promise<Array>} - Array of fingerprint documents
   */
  async findByStructureHash(structureHash, language, excludeSubmissionId = null) {
    try {
      const filters = {
        'metadata.structureHash': structureHash,
        language: language.toLowerCase(),
      };

      if (excludeSubmissionId) {
        filters.submissionId = { $ne: excludeSubmissionId };
      }

      return await this.findAll(filters, {
        populate: [
          {
            path: 'submissionId',
            select: 'userId taskId code createdAt',
          },
        ],
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create fingerprint for submission
   * @param {string|ObjectId} submissionId - Submission ID
   * @param {Object} fingerprintData - Fingerprint data
   * @returns {Promise<Object>} - Created fingerprint document
   */
  async createForSubmission(submissionId, fingerprintData) {
    try {
      // Check if fingerprint already exists
      const existing = await this.findBySubmissionId(submissionId);
      if (existing) {
        // Update existing fingerprint
        return await this.update(existing._id, {
          ...fingerprintData,
          submissionId,
        }, { new: true });
      }

      // Create new fingerprint
      return await this.create({
        submissionId,
        ...fingerprintData,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get fingerprint statistics
   * @param {string} language - Programming language (optional)
   * @returns {Promise<Object>} - Statistics object
   */
  async getStatistics(language = null) {
    try {
      const filters = language ? { language: language.toLowerCase() } : {};

      const [total, uniqueHashes, duplicates] = await Promise.all([
        this.count(filters),
        this.model.distinct('hash', filters).then(hashes => hashes.length),
        this.model.aggregate([
          { $match: filters },
          { $group: { _id: '$hash', count: { $sum: 1 } } },
          { $match: { count: { $gt: 1 } } },
          { $group: { _id: null, total: { $sum: '$count' } } },
        ]),
      ]);

      return {
        total,
        uniqueHashes,
        duplicateCount: duplicates.length > 0 ? duplicates[0].total : 0,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete fingerprint by submission ID
   * @param {string|ObjectId} submissionId - Submission ID
   * @returns {Promise<Object|null>} - Deleted fingerprint document
   */
  async deleteBySubmissionId(submissionId) {
    try {
      const fingerprint = await this.findBySubmissionId(submissionId);
      if (fingerprint) {
        return await this.delete(fingerprint._id);
      }
      return null;
    } catch (error) {
      throw error;
    }
  }
}

export default FingerprintRepository;

