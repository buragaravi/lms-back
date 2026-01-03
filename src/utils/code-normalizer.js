import esprima from 'esprima';
import HashUtil from './hash.util.js';
import logger from './logger.js';

/**
 * Code normalization utility
 * Normalizes code by removing comments, whitespace, and normalizing identifiers
 */
class CodeNormalizer {
  /**
   * Normalize JavaScript code
   * @param {string} code - JavaScript code
   * @returns {string} - Normalized code
   */
  static normalizeJavaScript(code) {
    try {
      // Parse AST
      const ast = esprima.parseScript(code, { 
        tolerant: true,
        loc: false,
        range: false
      });

      // Remove comments and whitespace
      let normalized = code
        .replace(/\/\*[\s\S]*?\*\//g, '') // Block comments
        .replace(/\/\/.*$/gm, '') // Line comments
        .replace(/\s+/g, ' ') // Multiple whitespace to single space
        .trim();

      // Normalize identifiers (replace with placeholders)
      // This is a simplified version - full implementation would traverse AST
      normalized = normalized
        .replace(/\b(var|let|const|function|class|if|else|for|while|return)\b/g, '')
        .replace(/\b[a-zA-Z_$][a-zA-Z0-9_$]*\b/g, (match) => {
          // Replace variable names with VAR_1, VAR_2, etc.
          return 'VAR';
        })
        .replace(/VAR+/g, 'VAR');

      return normalized;
    } catch (error) {
      logger.warn('JavaScript normalization failed, using basic normalization:', error.message);
      return this.basicNormalize(code);
    }
  }

  /**
   * Normalize Python code
   * @param {string} code - Python code
   * @returns {string} - Normalized code
   */
  static normalizePython(code) {
    try {
      // Basic Python normalization
      // Full implementation would use Python AST parser
      let normalized = code
        .replace(/#.*$/gm, '') // Line comments
        .replace(/""".*?"""/gs, '') // Docstrings
        .replace(/'''.*?'''/gs, '') // Docstrings
        .replace(/\s+/g, ' ')
        .trim();

      // Normalize identifiers
      normalized = normalized
        .replace(/\b(def|class|if|else|for|while|return|import|from)\b/g, '')
        .replace(/\b[a-zA-Z_][a-zA-Z0-9_]*\b/g, 'VAR')
        .replace(/VAR+/g, 'VAR');

      return normalized;
    } catch (error) {
      logger.warn('Python normalization failed, using basic normalization:', error.message);
      return this.basicNormalize(code);
    }
  }

  /**
   * Basic normalization (fallback)
   * @param {string} code - Code to normalize
   * @returns {string} - Normalized code
   */
  static basicNormalize(code) {
    return code
      .replace(/\/\*[\s\S]*?\*\//g, '') // Block comments
      .replace(/\/\/.*$/gm, '') // Line comments
      .replace(/#.*$/gm, '') // Python comments
      .replace(/\s+/g, ' ') // Multiple whitespace
      .trim();
  }

  /**
   * Normalize code based on language
   * @param {string} code - Code to normalize
   * @param {string} language - Programming language
   * @returns {string} - Normalized code
   */
  static normalize(code, language) {
    const lang = language.toLowerCase();
    
    switch (lang) {
      case 'javascript':
      case 'js':
      case 'typescript':
      case 'ts':
        return this.normalizeJavaScript(code);
      case 'python':
      case 'py':
        return this.normalizePython(code);
      default:
        logger.warn(`No specific normalizer for ${language}, using basic normalization`);
        return this.basicNormalize(code);
    }
  }

  /**
   * Tokenize normalized code
   * @param {string} normalizedCode - Normalized code
   * @returns {string[]} - Array of tokens
   */
  static tokenize(normalizedCode) {
    return normalizedCode
      .split(/\s+/)
      .filter(token => token.length > 0);
  }

  /**
   * Generate fingerprint from code
   * @param {string} code - Code to fingerprint
   * @param {string} language - Programming language
   * @returns {Object} - Fingerprint data
   */
  static generateFingerprint(code, language) {
    const normalized = this.normalize(code, language);
    const tokens = this.tokenize(normalized);
    const hash = HashUtil.generateFingerprint(normalized);

    return {
      normalized,
      tokens,
      hash,
    };
  }
}

export default CodeNormalizer;

