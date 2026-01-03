import jwt from 'jsonwebtoken';
import UserRepository from '../repositories/user.repository.js';
import { HTTP_STATUS } from '../config/constants.js';
import logger from '../utils/logger.js';

/**
 * Authentication Middleware
 * Verifies JWT tokens and attaches user to request
 */
class AuthMiddleware {
  constructor() {
    this.userRepository = new UserRepository();
  }

  /**
   * Verify JWT token
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async verifyToken(req, res, next) {
    try {
      // Get token from header
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: 'No token provided',
        });
      }

      const token = authHeader.substring(7); // Remove 'Bearer ' prefix

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      let user;

      // Check if it's an admin token
      if (decoded.role === 'superadmin') {
        // Dynamic import to avoid circular dependencies if any, or just standard import
        // Assuming Admin model is available. We need to import it at top of file.
        const Admin = (await import('../models/Admin.model.js')).default;
        user = await Admin.findById(decoded.userId);
        // Add helper method if needed or map property
        if (user) {
          user.isAdmin = () => true;
        }
      } else {
        // Get user from database
        user = await this.userRepository.findById(decoded.userId);
      }

      if (!user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: 'User not found',
        });
      }

      // Attach user to request
      req.user = user;
      req.userId = user._id;

      next();
    } catch (error) {
      logger.error('Token verification failed:', error);

      if (error.name === 'JsonWebTokenError') {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: 'Invalid token',
        });
      }

      if (error.name === 'TokenExpiredError') {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: 'Token expired',
        });
      }

      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Authentication failed',
      });
    }
  }

  /**
   * Check if user is admin
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  requireAdmin(req, res, next) {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Authentication required',
      });
    }

    if (!req.user.isAdmin()) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Admin access required',
      });
    }

    next();
  }

  /**
   * Optional authentication (doesn't fail if no token)
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async optionalAuth(req, res, next) {
    try {
      const authHeader = req.headers.authorization;

      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await this.userRepository.findById(decoded.userId);

        if (user) {
          req.user = user;
          req.userId = user._id;
        }
      }

      next();
    } catch (error) {
      // Ignore errors for optional auth
      next();
    }
  }
}

const authMiddleware = new AuthMiddleware();

export default authMiddleware;

