import mongoose from 'mongoose';
import logger from '../utils/logger.js';

/**
 * Database connection configuration
 * Handles MongoDB connection with proper error handling and reconnection logic
 */
class Database {
  constructor() {
    this.connection = null;
  }

  /**
   * Connect to MongoDB
   * @returns {Promise<void>}
   */
  async connect() {
    try {
      const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/code-reviewer';
      
      const options = {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000, // Increased timeout
        socketTimeoutMS: 45000,
        connectTimeoutMS: 10000,
      };

      this.connection = await mongoose.connect(mongoUri, options);
      
      logger.info(`MongoDB connected: ${this.connection.connection.host}`);
      
      // Handle connection events
      mongoose.connection.on('error', (err) => {
        logger.error('MongoDB connection error:', err);
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
      });

      mongoose.connection.on('reconnected', () => {
        logger.info('MongoDB reconnected');
      });

      // Graceful shutdown
      process.on('SIGINT', this.disconnect.bind(this));
      process.on('SIGTERM', this.disconnect.bind(this));

    } catch (error) {
      logger.error('MongoDB connection failed:', error);
      logger.error('Please ensure MongoDB is running on:', mongoUri);
      logger.error('To start MongoDB:');
      logger.error('  - Windows: net start MongoDB (or start MongoDB service)');
      logger.error('  - macOS/Linux: sudo systemctl start mongod (or mongod)');
      logger.error('  - Docker: docker run -d -p 27017:27017 --name mongodb mongo');
      throw error;
    }
  }

  /**
   * Disconnect from MongoDB
   * @returns {Promise<void>}
   */
  async disconnect() {
    try {
      if (this.connection) {
        await mongoose.disconnect();
        logger.info('MongoDB disconnected gracefully');
      }
    } catch (error) {
      logger.error('Error disconnecting from MongoDB:', error);
      throw error;
    }
  }

  /**
   * Check if database is connected
   * @returns {boolean}
   */
  isConnected() {
    return mongoose.connection.readyState === 1;
  }
}

// Export singleton instance
const database = new Database();
export default database;

