import ollamaConfig from '../../config/ollama.js';
import promptService from './prompt.service.js';
import logger from '../../utils/logger.js';

/**
 * LLM Service
 * Handles communication with Ollama for code review
 */
class LLMService {
  constructor() {
    this.client = ollamaConfig.getClient();
    this.model = ollamaConfig.getModel();
    this.promptService = new promptService();
  }

  /**
   * Generate code review using LLM
   * @param {string} code - Code to review
   * @param {string} language - Programming language
   * @param {Object} executionResult - Result of code execution (optional)
   * @returns {Promise<Object>} - Review object
   */
  async generateReview(code, language, executionResult = null) {
    try {
      const prompt = this.promptService.buildReviewPrompt(language, code, executionResult);

      logger.debug(`Generating review for ${language} code (${code.length} chars)`);

      const startTime = Date.now();

      const response = await this.client.post('/api/generate', {
        model: this.model,
        prompt,
        stream: false,
        options: {
          temperature: 0.3, // Lower temperature for more consistent output
          top_p: 0.9,
        },
      });

      const duration = Date.now() - startTime;
      logger.info(`LLM review generated in ${duration}ms`);

      // Parse response
      const reviewData = this.promptService.parseLLMResponse(response.data.response);

      if (!reviewData) {
        logger.warn('Failed to parse LLM response, using default review');
        return this.promptService.getDefaultReview();
      }

      return reviewData;
    } catch (error) {
      logger.error('LLM review generation failed:', error);

      // Return default review on error
      return this.promptService.getDefaultReview();
    }
  }

  /**
   * Chat with the LLM
   * @param {string} message - User message
   * @param {Array} history - Chat history
   * @returns {Promise<string>} - LLM response
   */
  async chat(message, history = []) {
    try {
      const prompt = this.promptService.buildChatPrompt(message, history);

      logger.debug(`Generating chat response for message: ${message.substring(0, 50)}...`);

      const response = await this.client.post('/api/generate', {
        model: this.model,
        prompt,
        stream: false,
        options: {
          temperature: 0.7, // Higher temperature for more natural conversation
          top_p: 0.9,
          stop: ['Student:', 'Teacher:'], // Stop tokens to prevent self-conversation
        },
      });

      return response.data.response.trim();
    } catch (error) {
      logger.error('LLM chat generation failed:', error);
      throw error;
    }
  }

  /**
   * Compare two code snippets for similarity
   * @param {string} code1 - First code snippet
   * @param {string} code2 - Second code snippet
   * @param {string} language - Programming language
   * @returns {Promise<Object>} - Similarity analysis
   */
  async compareCode(code1, code2, language) {
    try {
      const prompt = this.promptService.buildComparisonPrompt(language, code1, code2);

      logger.debug(`Comparing code snippets in ${language}`);

      const response = await this.client.post('/api/generate', {
        model: this.model,
        prompt,
        stream: false,
        options: {
          temperature: 0.2,
          top_p: 0.9,
        },
      });

      // Parse response
      const jsonMatch = response.data.response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          similarity: parsed.similarity || 0,
          similarityType: parsed.similarityType || 'none',
          similarSnippets: parsed.similarSnippets || [],
          explanation: parsed.explanation || '',
        };
      }

      return {
        similarity: 0,
        similarityType: 'none',
        similarSnippets: [],
        explanation: 'Could not analyze similarity',
      };
    } catch (error) {
      logger.error('LLM code comparison failed:', error);
      return {
        similarity: 0,
        similarityType: 'none',
        similarSnippets: [],
        explanation: 'Comparison failed',
      };
    }
  }

  /**
   * Test LLM connection
   * @returns {Promise<boolean>} - True if connection successful
   */
  async testConnection() {
    try {
      return await ollamaConfig.testConnection();
    } catch (error) {
      logger.error('LLM connection test failed:', error);
      return false;
    }
  }

  /**
   * Get model information
   * @returns {Object} - Model info
   */
  getModelInfo() {
    return {
      model: this.model,
      baseURL: ollamaConfig.getBaseURL(),
    };
  }
}

export default LLMService;

