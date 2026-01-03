import Joi from 'joi';
import { HTTP_STATUS } from '../config/constants.js';

/**
 * Validation Middleware
 * Validates request data using Joi schemas
 */

// Validation schemas
const schemas = {
  register: Joi.object({
    username: Joi.string().min(3).max(30).alphanum().required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  }),

  login: Joi.object({
    usernameOrEmail: Joi.string().required(),
    password: Joi.string().required(),
  }),

  createTask: Joi.object({
    title: Joi.string().min(1).max(200).required(),
    description: Joi.string().min(1).required(),
    language: Joi.string().valid('javascript', 'python', 'java', 'cpp', 'c', 'typescript').required(),
    difficulty: Joi.string().valid('easy', 'medium', 'hard').required(),
    starterCode: Joi.string().allow('').optional(),
    testCases: Joi.array().items(
      Joi.object({
        input: Joi.string().required(),
        expectedOutput: Joi.string().required(),
        description: Joi.string().allow('').optional(),
      })
    ).min(1).required(),
    xpReward: Joi.number().min(0).optional(),
  }),

  submitCode: Joi.object({
    taskId: Joi.string().required(),
    code: Joi.string().min(1).required(),
    language: Joi.string().valid('javascript', 'python', 'java', 'cpp', 'c', 'typescript').required(),
  }),
};

/**
 * Validate request data
 * @param {string} schemaName - Schema name
 * @returns {Function} - Express middleware
 */
const validate = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName];
    
    if (!schema) {
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Validation schema not found',
      });
    }

    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    // Replace req.body with validated and sanitized data
    req.body = value;
    next();
  };
};

export default validate;

