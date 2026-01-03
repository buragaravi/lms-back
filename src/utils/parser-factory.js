import esprima from 'esprima';
import crypto from 'crypto';
import logger from './logger.js';

/**
 * Parser Factory
 * Creates language-specific parsers for AST operations
 */
class ParserFactory {
  /**
   * Create parser for specific language
   * @param {string} language - Programming language
   * @returns {Object} - Parser instance with parse method
   */
  static create(language) {
    const lang = language.toLowerCase();

    switch (lang) {
      case 'javascript':
      case 'js':
        return new JavaScriptParser();
      case 'typescript':
      case 'ts':
        return new JavaScriptParser(); // TypeScript uses similar parser
      case 'python':
      case 'py':
        return new PythonParser();
      default:
        logger.warn(`No parser available for ${language}, using generic parser`);
        return new GenericParser();
    }
  }

  /**
   * Check if language is supported
   * @param {string} language - Programming language
   * @returns {boolean} - True if supported
   */
  static isSupported(language) {
    const supported = ['javascript', 'js', 'typescript', 'ts', 'python', 'py'];
    return supported.includes(language.toLowerCase());
  }
}

/**
 * JavaScript Parser
 */
class JavaScriptParser {
  /**
   * Parse JavaScript code to AST
   * @param {string} code - JavaScript code
   * @returns {Object} - AST object
   */
  parse(code) {
    try {
      return esprima.parseScript(code, {
        tolerant: true,
        loc: true,
        range: true,
      });
    } catch (error) {
      logger.error('JavaScript parsing failed:', error);
      throw new Error(`Failed to parse JavaScript: ${error.message}`);
    }
  }

  /**
   * Get AST structure hash
   * @param {string} code - JavaScript code
   * @returns {string} - Hash of AST structure
   */
  getStructureHash(code) {
    const ast = this.parse(code);
    // Extract structure (types and relationships, ignore identifiers)
    const structure = JSON.stringify(ast, (key, value) => {
      if (key === 'name' || key === 'value') return undefined;
      return value;
    });
    return crypto.createHash('sha256').update(structure).digest('hex');
  }
}

/**
 * Python Parser (placeholder - would use Python AST in production)
 */
class PythonParser {
  parse(code) {
    // In production, would use Python AST parser
    // For now, return basic structure
    logger.warn('Python AST parsing not fully implemented');
    return {
      type: 'Module',
      body: [],
      raw: code,
    };
  }

  getStructureHash(code) {
    // Simplified hash for Python
    return crypto.createHash('sha256').update(code).digest('hex');
  }
}

/**
 * Generic Parser (fallback)
 */
class GenericParser {
  parse(code) {
    return {
      type: 'Program',
      body: [],
      raw: code,
    };
  }

  getStructureHash(code) {
    return crypto.createHash('sha256').update(code).digest('hex');
  }
}

export default ParserFactory;

