import FingerprintRepository from '../../repositories/fingerprint.repository.js';
import FingerprintService from './fingerprint.service.js';
import LLMService from '../review/llm.service.js';
import ParserFactory from '../../utils/parser-factory.js';
import { PLAGIARISM_WEIGHTS, PLAGIARISM_THRESHOLDS } from '../../config/constants.js';
import logger from '../../utils/logger.js';

/**
 * Plagiarism Service
 * Orchestrates multi-strategy plagiarism detection
 */
class PlagiarismService {
  constructor() {
    this.fingerprintRepository = new FingerprintRepository();
    this.fingerprintService = new FingerprintService();
    this.llmService = new LLMService();
  }

  /**
   * Detect plagiarism in code
   * @param {string} code - Code to check
   * @param {string} language - Programming language
   * @param {string|ObjectId} submissionId - Current submission ID (to exclude)
   * @returns {Promise<Object>} - Plagiarism detection result
   */
  async detect(code, language, submissionId = null) {
    try {
      // Create fingerprint
      const fingerprint = this.fingerprintService.createFingerprint(code, language);

      // Run detection strategies
      const [fingerprintMatches, astMatches] = await Promise.all([
        this.detectFingerprint(fingerprint, language, submissionId),
        this.detectAST(fingerprint, language, submissionId),
      ]);

      // Calculate weighted scores
      const fingerprintScore = this.calculateFingerprintScore(fingerprintMatches);
      const astScore = this.calculateASTScore(astMatches, fingerprint);

      // LLM semantic comparison (only if suspicious)
      let llmScore = 0;
      if (fingerprintScore > PLAGIARISM_THRESHOLDS.SUSPICIOUS || astScore > PLAGIARISM_THRESHOLDS.SUSPICIOUS) {
        llmScore = await this.detectLLM(code, fingerprintMatches, language);
      }

      // Calculate final plagiarism score
      const finalScore = this.calculateFinalScore(fingerprintScore, astScore, llmScore);

      // Get similar snippets
      const matches = this.formatMatches(fingerprintMatches, astMatches, finalScore);

      return {
        score: finalScore,
        matches,
        breakdown: {
          fingerprint: fingerprintScore,
          ast: astScore,
          llm: llmScore,
        },
        status: this.getPlagiarismStatus(finalScore),
      };
    } catch (error) {
      logger.error('Plagiarism detection failed:', error);
      return {
        score: 0,
        matches: [],
        breakdown: { fingerprint: 0, ast: 0, llm: 0 },
        status: 'clean',
      };
    }
  }

  /**
   * Detect plagiarism using fingerprint matching
   * @param {Object} fingerprint - Current fingerprint
   * @param {string} language - Programming language
   * @param {string|ObjectId} excludeSubmissionId - Submission to exclude
   * @returns {Promise<Array>} - Array of matching fingerprints
   */
  async detectFingerprint(fingerprint, language, excludeSubmissionId) {
    try {
      const matches = await this.fingerprintRepository.findSimilar(
        fingerprint.hash,
        language,
        excludeSubmissionId
      );

      return matches.map(match => ({
        fingerprint: match,
        similarity: 100, // Exact match
        type: 'exact',
      }));
    } catch (error) {
      logger.error('Fingerprint detection failed:', error);
      return [];
    }
  }

  /**
   * Detect plagiarism using AST similarity
   * @param {Object} fingerprint - Current fingerprint
   * @param {string} language - Programming language
   * @param {string|ObjectId} excludeSubmissionId - Submission to exclude
   * @returns {Promise<Array>} - Array of similar fingerprints
   */
  async detectAST(fingerprint, language, excludeSubmissionId) {
    try {
      const structureHash = fingerprint.metadata?.structureHash;
      if (!structureHash) {
        return [];
      }

      const matches = await this.fingerprintRepository.findByStructureHash(
        structureHash,
        language,
        excludeSubmissionId
      );

      // Calculate token similarity for each match
      const results = [];
      for (const match of matches) {
        const comparison = this.fingerprintService.compareFingerprints(
          fingerprint,
          match
        );
        
        if (comparison.tokenSimilarity > 0.5) {
          results.push({
            fingerprint: match,
            similarity: comparison.tokenSimilarity * 100,
            type: 'structural',
          });
        }
      }

      return results;
    } catch (error) {
      logger.error('AST detection failed:', error);
      return [];
    }
  }

  /**
   * Detect plagiarism using LLM semantic comparison
   * @param {string} code - Current code
   * @param {Array} matches - Existing matches
   * @param {string} language - Programming language
   * @returns {Promise<number>} - LLM similarity score (0-100)
   */
  async detectLLM(code, matches, language) {
    try {
      if (matches.length === 0) {
        return 0;
      }

      // Compare with top match
      const topMatch = matches[0];
      const comparisonCode = topMatch.fingerprint.normalized;

      const result = await this.llmService.compareCode(code, comparisonCode, language);
      return result.similarity || 0;
    } catch (error) {
      logger.error('LLM detection failed:', error);
      return 0;
    }
  }

  /**
   * Calculate fingerprint-based score
   * @param {Array} matches - Fingerprint matches
   * @returns {number} - Score (0-100)
   */
  calculateFingerprintScore(matches) {
    if (matches.length === 0) {
      return 0;
    }

    // Exact matches = 100% similarity
    return matches.some(m => m.type === 'exact') ? 100 : 0;
  }

  /**
   * Calculate AST-based score
   * @param {Array} matches - AST matches
   * @param {Object} currentFingerprint - Current fingerprint
   * @returns {number} - Score (0-100)
   */
  calculateASTScore(matches, currentFingerprint) {
    if (matches.length === 0) {
      return 0;
    }

    // Average similarity of matches
    const avgSimilarity = matches.reduce((sum, m) => sum + m.similarity, 0) / matches.length;
    return Math.min(avgSimilarity, 100);
  }

  /**
   * Calculate final weighted plagiarism score
   * @param {number} fingerprintScore - Fingerprint score
   * @param {number} astScore - AST score
   * @param {number} llmScore - LLM score
   * @returns {number} - Final score (0-100)
   */
  calculateFinalScore(fingerprintScore, astScore, llmScore) {
    const weighted = 
      fingerprintScore * PLAGIARISM_WEIGHTS.FINGERPRINT +
      astScore * PLAGIARISM_WEIGHTS.AST +
      llmScore * PLAGIARISM_WEIGHTS.LLM;

    return Math.min(Math.round(weighted), 100);
  }

  /**
   * Format matches for response
   * @param {Array} fingerprintMatches - Fingerprint matches
   * @param {Array} astMatches - AST matches
   * @param {number} finalScore - Final score
   * @returns {Array} - Formatted matches
   */
  formatMatches(fingerprintMatches, astMatches, finalScore) {
    const allMatches = [...fingerprintMatches, ...astMatches];
    
    // Remove duplicates and sort by similarity
    const uniqueMatches = [];
    const seenIds = new Set();

    for (const match of allMatches) {
      const submissionId = match.fingerprint.submissionId?.toString();
      if (!seenIds.has(submissionId)) {
        seenIds.add(submissionId);
        uniqueMatches.push({
          submissionId: match.fingerprint.submissionId,
          similarity: match.similarity,
          snippet: match.fingerprint.normalized.substring(0, 200), // First 200 chars
          type: match.type,
        });
      }
    }

    // Sort by similarity descending
    uniqueMatches.sort((a, b) => b.similarity - a.similarity);

    // Return top 5 matches
    return uniqueMatches.slice(0, 5);
  }

  /**
   * Get plagiarism status
   * @param {number} score - Plagiarism score
   * @returns {string} - Status ('clean' | 'suspicious' | 'likely')
   */
  getPlagiarismStatus(score) {
    if (score < PLAGIARISM_THRESHOLDS.SUSPICIOUS) {
      return 'clean';
    } else if (score < PLAGIARISM_THRESHOLDS.LIKELY) {
      return 'suspicious';
    } else {
      return 'likely';
    }
  }
}

export default PlagiarismService;

