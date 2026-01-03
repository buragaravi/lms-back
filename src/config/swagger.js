import swaggerJsdoc from 'swagger-jsdoc';

/**
 * Swagger/OpenAPI Configuration
 * Generates API documentation from JSDoc comments
 */
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Code Reviewer API',
      version: '1.0.0',
      description: 'AI-Powered Local Code-Reviewer Backend API Documentation',
      contact: {
        name: 'API Support',
        email: 'support@example.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:7000',
        description: 'Development server',
      },
      {
        url: 'http://localhost:5000',
        description: 'Alternative development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'User ID',
              example: '507f1f77bcf86cd799439011',
            },
            username: {
              type: 'string',
              description: 'Username',
              example: 'johndoe',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email',
              example: 'john@example.com',
            },
            role: {
              type: 'string',
              enum: ['student', 'admin'],
              description: 'User role',
              example: 'student',
            },
            xp: {
              type: 'number',
              description: 'Experience points',
              example: 1500,
            },
            level: {
              type: 'number',
              description: 'User level',
              example: 2,
            },
            badges: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'User badges',
              example: ['first-submission', 'perfect-score'],
            },
          },
        },
        Task: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Task ID',
              example: '507f1f77bcf86cd799439011',
            },
            title: {
              type: 'string',
              description: 'Task title',
              example: 'Reverse a String',
            },
            description: {
              type: 'string',
              description: 'Task description',
              example: 'Write a function to reverse a string',
            },
            language: {
              type: 'string',
              enum: ['javascript', 'python', 'java', 'cpp', 'c', 'typescript'],
              description: 'Programming language',
              example: 'javascript',
            },
            difficulty: {
              type: 'string',
              enum: ['easy', 'medium', 'hard'],
              description: 'Task difficulty',
              example: 'easy',
            },
            starterCode: {
              type: 'string',
              description: 'Starter code template',
              example: 'function reverseString(str) {\n  // Your code here\n}',
            },
            testCases: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  input: {
                    type: 'string',
                    example: 'hello',
                  },
                  expectedOutput: {
                    type: 'string',
                    example: 'olleh',
                  },
                },
              },
            },
            xpReward: {
              type: 'number',
              description: 'Base XP reward',
              example: 100,
            },
          },
        },
        Submission: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Submission ID',
              example: '507f1f77bcf86cd799439011',
            },
            userId: {
              type: 'string',
              description: 'User ID',
              example: '507f1f77bcf86cd799439011',
            },
            taskId: {
              type: 'string',
              description: 'Task ID',
              example: '507f1f77bcf86cd799439011',
            },
            code: {
              type: 'string',
              description: 'Submitted code',
              example: 'function reverseString(str) {\n  return str.split("").reverse().join("");\n}',
            },
            language: {
              type: 'string',
              enum: ['javascript', 'python', 'java', 'cpp', 'c', 'typescript'],
              example: 'javascript',
            },
            review: {
              type: 'object',
              properties: {
                score: {
                  type: 'number',
                  minimum: 0,
                  maximum: 100,
                  example: 95,
                },
                breakdown: {
                  type: 'object',
                  properties: {
                    readability: { type: 'number', example: 98 },
                    optimization: { type: 'number', example: 90 },
                    cleanliness: { type: 'number', example: 95 },
                    logic: { type: 'number', example: 97 },
                  },
                },
                improvements: {
                  type: 'array',
                  items: { type: 'string' },
                  example: ['Use descriptive variable names'],
                },
                mistakes: {
                  type: 'array',
                  items: { type: 'string' },
                  example: [],
                },
                bestPractices: {
                  type: 'array',
                  items: { type: 'string' },
                  example: ['Use const for variables not reassigned'],
                },
                explanation: {
                  type: 'string',
                  example: 'Excellent implementation with minor improvements recommended.',
                },
              },
            },
            plagiarism: {
              type: 'object',
              properties: {
                score: {
                  type: 'number',
                  minimum: 0,
                  maximum: 100,
                  example: 0,
                },
                matches: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      submissionId: { type: 'string' },
                      similarity: { type: 'number' },
                      snippet: { type: 'string' },
                    },
                  },
                },
              },
            },
            finalScore: {
              type: 'number',
              minimum: 0,
              maximum: 100,
              example: 95,
            },
            xpEarned: {
              type: 'number',
              example: 120,
            },
            status: {
              type: 'string',
              enum: ['pending', 'reviewing', 'completed', 'failed'],
              example: 'completed',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Error message',
            },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'Operation successful',
            },
            data: {
              type: 'object',
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication endpoints',
      },
      {
        name: 'Tasks',
        description: 'Task management endpoints',
      },
      {
        name: 'Submissions',
        description: 'Code submission and review endpoints',
      },
      {
        name: 'Users',
        description: 'User profile and progress endpoints',
      },
      {
        name: 'Admin',
        description: 'Admin-only endpoints for management and analytics',
      },
      {
        name: 'Health',
        description: 'Health check endpoints',
      },
    ],
  },
  apis: [
    './src/routes/*.js',
    './src/server.js',
  ],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;

