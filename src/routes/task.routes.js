import express from 'express';
import taskController from '../controllers/task.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import validate from '../middleware/validation.middleware.js';

const router = express.Router();

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Get all tasks
 *     tags: [Tasks]
 *     parameters:
 *       - in: query
 *         name: language
 *         schema:
 *           type: string
 *           enum: [javascript, python, java, cpp, c, typescript]
 *         description: Filter by programming language
 *       - in: query
 *         name: difficulty
 *         schema:
 *           type: string
 *           enum: [easy, medium, hard]
 *         description: Filter by difficulty
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page
 *     responses:
 *       200:
 *         description: Tasks retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 */
router.get('/', taskController.getAllTasks.bind(taskController));

/**
 * @swagger
 * /api/tasks/{id}:
 *   get:
 *     summary: Get single task by ID
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     responses:
 *       200:
 *         description: Task retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Task not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id', taskController.getTask.bind(taskController));

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     summary: Create new task (Admin only)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - language
 *               - difficulty
 *               - testCases
 *             properties:
 *               title:
 *                 type: string
 *                 example: Reverse a String
 *               description:
 *                 type: string
 *                 example: Write a function to reverse a string
 *               language:
 *                 type: string
 *                 enum: [javascript, python, java, cpp, c, typescript]
 *                 example: javascript
 *               difficulty:
 *                 type: string
 *                 enum: [easy, medium, hard]
 *                 example: easy
 *               starterCode:
 *                 type: string
 *                 example: function reverseString(str) { }
 *               testCases:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     input:
 *                       type: string
 *                       example: hello
 *                     expectedOutput:
 *                       type: string
 *                       example: olleh
 *               xpReward:
 *                 type: number
 *                 example: 100
 *     responses:
 *       201:
 *         description: Task created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
router.post(
  '/',
  authMiddleware.verifyToken.bind(authMiddleware),
  authMiddleware.requireAdmin.bind(authMiddleware),
  validate('createTask'),
  taskController.createTask.bind(taskController)
);

/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     summary: Update task (Admin only)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Task'
 *     responses:
 *       200:
 *         description: Task updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Task not found
 *       403:
 *         description: Admin access required
 */
router.put(
  '/:id',
  authMiddleware.verifyToken.bind(authMiddleware),
  authMiddleware.requireAdmin.bind(authMiddleware),
  validate('createTask'),
  taskController.updateTask.bind(taskController)
);

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: Delete task (Admin only)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Task not found
 *       403:
 *         description: Admin access required
 */
router.delete(
  '/:id',
  authMiddleware.verifyToken.bind(authMiddleware),
  authMiddleware.requireAdmin.bind(authMiddleware),
  taskController.deleteTask.bind(taskController)
);

export default router;
