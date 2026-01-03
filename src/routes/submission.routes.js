import express from 'express';
import submissionController from '../controllers/submission.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import validate from '../middleware/validation.middleware.js';

const router = express.Router();

/**
 * @swagger
 * /api/submissions:
 *   post:
 *     summary: Submit code for review
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - taskId
 *               - code
 *               - language
 *             properties:
 *               taskId:
 *                 type: string
 *                 description: Task ID
 *                 example: 507f1f77bcf86cd799439011
 *               code:
 *                 type: string
 *                 description: Code to submit
 *                 example: |
 *                   function reverseString(str) {
 *                     return str.split("").reverse().join("");
 *                   }
 *               language:
 *                 type: string
 *                 enum: [javascript, python, java, cpp, c, typescript]
 *                 example: javascript
 *     responses:
 *       201:
 *         description: Code submitted and reviewed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: Code submitted and reviewed successfully
 *               data:
 *                 submission:
 *                   id: 507f1f77bcf86cd799439011
 *                   finalScore: 95
 *                   xpEarned: 120
 *                 review:
 *                   score: 95
 *                   breakdown:
 *                     readability: 98
 *                     optimization: 90
 *                     cleanliness: 95
 *                     logic: 97
 *                 plagiarism:
 *                   score: 0
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/',
  authMiddleware.verifyToken.bind(authMiddleware),
  validate('submitCode'),
  submissionController.submitCode.bind(submissionController)
);

/**
 * @swagger
 * /api/submissions:
 *   get:
 *     summary: Get user's submissions
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: taskId
 *         schema:
 *           type: string
 *         description: Filter by task ID
 *     responses:
 *       200:
 *         description: Submissions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 */
router.get(
  '/',
  authMiddleware.verifyToken.bind(authMiddleware),
  submissionController.getUserSubmissions.bind(submissionController)
);

/**
 * @swagger
 * /api/submissions/{id}:
 *   get:
 *     summary: Get single submission with review
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Submission ID
 *     responses:
 *       200:
 *         description: Submission retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       403:
 *         description: Access denied
 *       404:
 *         description: Submission not found
 */
router.get(
  '/:id',
  authMiddleware.verifyToken.bind(authMiddleware),
  submissionController.getSubmission.bind(submissionController)
);

export default router;
