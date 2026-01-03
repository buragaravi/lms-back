import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import UserRepository from '../repositories/user.repository.js';
import { HTTP_STATUS, ROLES } from '../config/constants.js';
import logger from '../utils/logger.js';

/**
 * Auth Controller
 * Handles authentication-related requests
 */
class AuthController {
  constructor() {
    this.userRepository = new UserRepository();
  }

  /**
   * Register new user
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async register(req, res, next) {
    try {
      const { username, email, password } = req.body;

      // Check if user already exists
      const [emailExists, usernameExists] = await Promise.all([
        this.userRepository.emailExists(email),
        this.userRepository.usernameExists(username),
      ]);

      if (emailExists) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          message: 'Email already registered',
        });
      }

      if (usernameExists) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          message: 'Username already taken',
        });
      }

      // Hash password
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      // Create user
      const user = await this.userRepository.create({
        username,
        email,
        passwordHash,
        role: ROLES.STUDENT,
      });

      // Generate token
      const token = this.generateToken(user._id);

      logger.info(`User registered: ${user.username} (${user.email})`);

      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        message: 'User registered successfully',
        data: {
          token,
          user: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            xp: user.xp,
            level: user.level,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Login user
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async login(req, res, next) {
    try {
      const { usernameOrEmail, password } = req.body;

      // Find user by email or username
      const user = await this.userRepository.findByEmailOrUsername(
        usernameOrEmail,
        { withPassword: true }
      );

      if (!user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: 'Invalid credentials',
        });
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

      if (!isPasswordValid) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: 'Invalid credentials',
        });
      }

      // Generate token
      const token = this.generateToken(user._id);

      logger.info(`User logged in: ${user.username} (${user.email})`);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'Login successful',
        data: {
          token,
          user: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            xp: user.xp,
            level: user.level,
            badges: user.badges,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current user profile
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @param {Function} next - Express next function
   */
  async getMe(req, res, next) {
    try {
      const user = req.user;

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          user: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            xp: user.xp,
            level: user.level,
            badges: user.badges,
            createdAt: user.createdAt,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Generate JWT token
   * @param {string|ObjectId} userId - User ID
   * @returns {string} - JWT token
   */
  generateToken(userId) {
    const jwtSecret = process.env.JWT_SECRET;
    
    if (!jwtSecret) {
      logger.error('JWT_SECRET is not set in environment variables');
      throw new Error('JWT_SECRET is not configured. Please set JWT_SECRET in your .env file.');
    }

    return jwt.sign(
      { userId },
      jwtSecret,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '24h',
      }
    );
  }
}

const authController = new AuthController();
export default authController;

