import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.model.js';
import { HTTP_STATUS } from '../config/constants.js';
import logger from '../utils/logger.js';

/**
 * Admin Auth Controller
 * Handles admin authentication-related requests
 */
class AdminAuthController {
    /**
     * Login admin
     * @param {Object} req - Express request
     * @param {Object} res - Express response
     * @param {Function} next - Express next function
     */
    async login(req, res, next) {
        try {
            const { usernameOrEmail, password } = req.body;

            // Find admin by email or username
            const admin = await Admin.findOne({
                $or: [{ email: usernameOrEmail }, { username: usernameOrEmail }]
            }).select('+passwordHash');

            if (!admin) {
                return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                    success: false,
                    message: 'Invalid admin credentials',
                });
            }

            // Verify password
            const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);

            if (!isPasswordValid) {
                return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                    success: false,
                    message: 'Invalid admin credentials',
                });
            }

            // Generate token
            const token = this.generateToken(admin._id);

            logger.info(`Admin logged in: ${admin.username} (${admin.email})`);

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Admin login successful',
                data: {
                    token,
                    user: { // Keeping structure similar for frontend compatibility, but clearly role is superadmin
                        id: admin._id,
                        username: admin.username,
                        email: admin.email,
                        role: admin.role, // 'superadmin'
                    },
                },
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get current admin profile
     */
    async getMe(req, res, next) {
        try {
            // req.user is set by authMiddleware
            // BUT we need to make sure authMiddleware checks Admin model if role is superadmin
            // or we use a separate middleware.
            // For now, let's assume we update middleware to support both.

            let admin;
            if (req.user && req.user.role === 'superadmin') {
                admin = await Admin.findById(req.user.id);
            }

            if (!admin) {
                return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                    success: false,
                    message: 'Admin not found',
                });
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                data: {
                    user: {
                        id: admin._id,
                        username: admin.username,
                        email: admin.email,
                        role: admin.role,
                    },
                },
            });

        } catch (error) {
            next(error);
        }
    }

    /**
     * Generate JWT token
     * @param {string|ObjectId} userId - Admin ID
     * @returns {string} - JWT token
     */
    generateToken(userId) {
        const jwtSecret = process.env.JWT_SECRET;

        if (!jwtSecret) {
            logger.error('JWT_SECRET is not set in environment variables');
            throw new Error('JWT_SECRET is not configured.');
        }

        return jwt.sign(
            { userId, role: 'superadmin' }, // Include role in token
            jwtSecret,
            {
                expiresIn: '12h', // Admin sessions might be shorter or different
            }
        );
    }
}

const adminAuthController = new AdminAuthController();
export default adminAuthController;
