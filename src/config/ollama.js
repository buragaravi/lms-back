import axios from 'axios';
import logger from '../utils/logger.js';

/**
 * Ollama client configuration
 * Handles connection to local Ollama instance
 */
class OllamaConfig {
  constructor() {
    this.baseURL = process.env.OLLAMA_URL || 'http://localhost:11434';
    this.model = process.env.OLLAMA_MODEL || 'codellama';
    this.timeout = 180000; // 3 minutes for local LLM
    this.client = null;
    this.initializeClient();
  }

  /**
   * Initialize Axios client for Ollama
   */
  initializeClient() {
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        logger.debug(`Ollama request: ${config.method.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        logger.error('Ollama request error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        logger.debug(`Ollama response: ${response.status}`);
        return response;
      },
      (error) => {
        logger.error('Ollama response error:', error);
        if (error.code === 'ECONNREFUSED') {
          throw new Error('Ollama server is not running. Please start Ollama first.');
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Get Ollama client instance
   * @returns {axios.AxiosInstance}
   */
  getClient() {
    return this.client;
  }

  /**
   * Get configured model name
   * @returns {string}
   */
  getModel() {
    return this.model;
  }

  /**
   * Get base URL
   * @returns {string}
   */
  getBaseURL() {
    return this.baseURL;
  }

  /**
   * Test Ollama connection
   * @returns {Promise<boolean>}
   */
  async testConnection() {
    try {
      const response = await this.client.get('/api/tags');
      logger.info('Ollama connection test successful');
      return true;
    } catch (error) {
      logger.error('Ollama connection test failed:', error.message);
      return false;
    }
  }
}

// Export singleton instance
const ollamaConfig = new OllamaConfig();
export default ollamaConfig;

