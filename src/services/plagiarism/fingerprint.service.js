import CodeNormalizer from '../../utils/code-normalizer.js';
import ParserFactory from '../../utils/parser-factory.js';
import HashUtil from '../../utils/hash.util.js';
import logger from '../../utils/logger.js';

/**
 * Fingerprint Service
 * Handles code fingerprinting for plagiarism detection
 */
class FingerprintService {
  /**
   * Create fingerprint from code
   * @param {string} code - Code to fingerprint
   * @param {string} language - Programming language
   * @returns {Object} - Fingerprint data
   */
  createFingerprint(code, language) {
    try {
      // Normalize code
      const normalized = CodeNormalizer.normalize(code, language);
      
      // Tokenize
      const tokens = CodeNormalizer.tokenize(normalized);
      
      // Generate hash
      const hash = HashUtil.generateFingerprint(normalized);
      
      // Get structure hash (AST-based)
      let structureHash = null;
      try {
        const parser = ParserFactory.create(language);
        structureHash = parser.getStructureHash(code);
      } catch (error) {
        logger.warn(`Failed to generate structure hash for ${language}:`, error.message);
        structureHash = HashUtil.sha256(normalized);
      }

      return {
        normalized,
        hash,
        tokens,
        language: language.toLowerCase(),
        metadata: {
          codeLength: code.length,
          tokenCount: tokens.length,
          structureHash,
        },
      };
    } catch (error) {
      logger.error('Fingerprint creation failed:', error);
      throw error;
    }
  }

  /**
   * Compare two fingerprints
   * @param {Object} fingerprint1 - First fingerprint
   * @param {Object} fingerprint2 - Second fingerprint
   * @returns {Object} - Comparison result
   */
  compareFingerprints(fingerprint1, fingerprint2) {
    try {
      // Exact hash match
      const exactMatch = fingerprint1.hash === fingerprint2.hash;

      // Token similarity (Jaccard similarity)
      const tokenSimilarity = this.calculateTokenSimilarity(
        fingerprint1.tokens,
        fingerprint2.tokens
      );

      // Structure hash match
      const structureMatch = fingerprint1.metadata?.structureHash === 
                            fingerprint2.metadata?.structureHash;

      return {
        exactMatch,
        tokenSimilarity,
        structureMatch,
        similarity: exactMatch ? 100 : tokenSimilarity * 100,
      };
    } catch (error) {
      logger.error('Fingerprint comparison failed:', error);
      return {
        exactMatch: false,
        tokenSimilarity: 0,
        structureMatch: false,
        similarity: 0,
      };
    }
  }

  /**
   * Calculate token similarity using Jaccard index
   * @param {string[]} tokens1 - First token array
   * @param {string[]} tokens2 - Second token array
   * @returns {number} - Similarity score (0-1)
   */
  calculateTokenSimilarity(tokens1, tokens2) {
    if (tokens1.length === 0 && tokens2.length === 0) {
      return 1.0;
    }

    if (tokens1.length === 0 || tokens2.length === 0) {
      return 0.0;
    }

    // Convert to sets for intersection/union
    const set1 = new Set(tokens1);
    const set2 = new Set(tokens2);

    // Calculate intersection
    const intersection = new Set([...set1].filter(x => set2.has(x)));

    // Calculate union
    const union = new Set([...set1, ...set2]);

    // Jaccard similarity
    return intersection.size / union.size;
  }

  /**
   * Find similar code snippets in normalized text
   * @param {string} normalized1 - First normalized code
   * @param {string} normalized2 - Second normalized code
   * @param {number} minLength - Minimum snippet length
   * @returns {string[]} - Array of similar snippets
   */
  findSimilarSnippets(normalized1, normalized2, minLength = 20) {
    const snippets = [];
    const tokens1 = normalized1.split(/\s+/);
    const tokens2 = normalized2.split(/\s+/);

    // Find longest common subsequence
    for (let i = 0; i < tokens1.length; i++) {
      for (let j = 0; j < tokens2.length; j++) {
        let k = 0;
        while (
          i + k < tokens1.length &&
          j + k < tokens2.length &&
          tokens1[i + k] === tokens2[j + k]
        ) {
          k++;
        }

        if (k >= minLength) {
          const snippet = tokens1.slice(i, i + k).join(' ');
          if (snippet.length >= minLength) {
            snippets.push(snippet);
          }
        }
      }
    }

    return [...new Set(snippets)]; // Remove duplicates
  }
}

export default FingerprintService;

