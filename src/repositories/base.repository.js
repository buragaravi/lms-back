import logger from '../utils/logger.js';

/**
 * Base Repository
 * Provides common CRUD operations for all repositories
 * Implements Repository Pattern for data access abstraction
 */
class BaseRepository {
  /**
   * Constructor
   * @param {mongoose.Model} model - Mongoose model instance
   */
  constructor(model) {
    if (!model) {
      throw new Error('Model is required for repository');
    }
    this.model = model;
  }

  /**
   * Find document by ID
   * @param {string|ObjectId} id - Document ID
   * @param {Object} options - Query options (populate, select, etc.)
   * @returns {Promise<Object|null>} - Document or null
   */
  async findById(id, options = {}) {
    try {
      let query = this.model.findById(id);

      if (options.populate) {
        query = query.populate(options.populate);
      }

      if (options.select) {
        query = query.select(options.select);
      }

      const document = await query.exec();
      return document;
    } catch (error) {
      logger.error(`Error finding document by ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Find all documents matching filters
   * @param {Object} filters - MongoDB query filters
   * @param {Object} options - Query options (sort, limit, skip, populate)
   * @returns {Promise<Array>} - Array of documents
   */
  async findAll(filters = {}, options = {}) {
    try {
      let query = this.model.find(filters);

      if (options.sort) {
        query = query.sort(options.sort);
      }

      if (options.limit) {
        query = query.limit(options.limit);
      }

      if (options.skip) {
        query = query.skip(options.skip);
      }

      if (options.populate) {
        query = query.populate(options.populate);
      }

      if (options.select) {
        query = query.select(options.select);
      }

      const documents = await query.exec();
      return documents;
    } catch (error) {
      logger.error('Error finding documents:', error);
      throw error;
    }
  }

  /**
   * Find one document matching filters
   * @param {Object} filters - MongoDB query filters
   * @param {Object} options - Query options (populate, select)
   * @returns {Promise<Object|null>} - Document or null
   */
  async findOne(filters = {}, options = {}) {
    try {
      let query = this.model.findOne(filters);

      if (options.populate) {
        query = query.populate(options.populate);
      }

      if (options.select) {
        query = query.select(options.select);
      }

      const document = await query.exec();
      return document;
    } catch (error) {
      logger.error('Error finding one document:', error);
      throw error;
    }
  }

  /**
   * Create new document
   * @param {Object} data - Document data
   * @returns {Promise<Object>} - Created document
   */
  async create(data) {
    try {
      const document = new this.model(data);
      const saved = await document.save();
      logger.debug(`Created document: ${saved._id}`);
      return saved;
    } catch (error) {
      logger.error('Error creating document:', error);
      throw error;
    }
  }

  /**
   * Update document by ID
   * @param {string|ObjectId} id - Document ID
   * @param {Object} data - Update data
   * @param {Object} options - Update options (new, runValidators)
   * @returns {Promise<Object|null>} - Updated document or null
   */
  async update(id, data, options = {}) {
    try {
      const updateOptions = {
        new: options.new !== undefined ? options.new : true,
        runValidators: options.runValidators !== undefined ? options.runValidators : true,
        ...options,
      };

      const document = await this.model.findByIdAndUpdate(id, data, updateOptions);
      if (document) {
        logger.debug(`Updated document: ${id}`);
      }
      return document;
    } catch (error) {
      logger.error(`Error updating document ${id}:`, error);
      throw error;
    }
  }

  /**
   * Delete document by ID
   * @param {string|ObjectId} id - Document ID
   * @returns {Promise<Object|null>} - Deleted document or null
   */
  async delete(id) {
    try {
      const document = await this.model.findByIdAndDelete(id);
      if (document) {
        logger.debug(`Deleted document: ${id}`);
      }
      return document;
    } catch (error) {
      logger.error(`Error deleting document ${id}:`, error);
      throw error;
    }
  }

  /**
   * Count documents matching filters
   * @param {Object} filters - MongoDB query filters
   * @returns {Promise<number>} - Count of documents
   */
  async count(filters = {}) {
    try {
      const count = await this.model.countDocuments(filters);
      return count;
    } catch (error) {
      logger.error('Error counting documents:', error);
      throw error;
    }
  }

  /**
   * Check if document exists
   * @param {Object} filters - MongoDB query filters
   * @returns {Promise<boolean>} - True if exists
   */
  async exists(filters = {}) {
    try {
      const count = await this.model.countDocuments(filters);
      return count > 0;
    } catch (error) {
      logger.error('Error checking document existence:', error);
      throw error;
    }
  }

  /**
   * Bulk create documents
   * @param {Array} documents - Array of document data
   * @returns {Promise<Array>} - Array of created documents
   */
  async createMany(documents) {
    try {
      const created = await this.model.insertMany(documents);
      logger.debug(`Bulk created ${created.length} documents`);
      return created;
    } catch (error) {
      logger.error('Error bulk creating documents:', error);
      throw error;
    }
  }

  /**
   * Update many documents
   * @param {Object} filters - MongoDB query filters
   * @param {Object} data - Update data
   * @returns {Promise<Object>} - Update result
   */
  async updateMany(filters, data) {
    try {
      const result = await this.model.updateMany(filters, data);
      logger.debug(`Updated ${result.modifiedCount} documents`);
      return result;
    } catch (error) {
      logger.error('Error updating many documents:', error);
      throw error;
    }
  }

  /**
   * Delete many documents
   * @param {Object} filters - MongoDB query filters
   * @returns {Promise<Object>} - Delete result
   */
  async deleteMany(filters) {
    try {
      const result = await this.model.deleteMany(filters);
      logger.debug(`Deleted ${result.deletedCount} documents`);
      return result;
    } catch (error) {
      logger.error('Error deleting many documents:', error);
      throw error;
    }
  }
}

export default BaseRepository;

