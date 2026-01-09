import express from 'express';
import reminderController from '../controllers/reminderController.js';
import auth from '../middleware/auth.js';
import { validate, reminderRules } from '../middleware/validation.js';

const router = express.Router();

// All routes require authentication
router.use(auth);

/**
 * @swagger
 * /api/reminders:
 *   get:
 *     summary: Get all reminders
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', reminderController.getAll);

/**
 * @swagger
 * /api/reminders/today:
 *   get:
 *     summary: Get today's reminders
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 */
router.get('/today', reminderController.getToday);

/**
 * @swagger
 * /api/reminders/{id}:
 *   get:
 *     summary: Get a reminder by ID
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', reminderController.getOne);

/**
 * @swagger
 * /api/reminders:
 *   post:
 *     summary: Create a new reminder
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - medicationId
 *               - reminderTime
 *             properties:
 *               medicationId:
 *                 type: string
 *               reminderTime:
 *                 type: string
 *                 example: "08:00"
 *               daysOfWeek:
 *                 type: array
 *                 items:
 *                   type: integer
 *               label:
 *                 type: string
 */
router.post('/', reminderRules, validate, reminderController.create);

/**
 * @swagger
 * /api/reminders/{id}:
 *   put:
 *     summary: Update a reminder
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 */
router.put('/:id', reminderController.update);

/**
 * @swagger
 * /api/reminders/{id}:
 *   delete:
 *     summary: Delete a reminder
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', reminderController.remove);

/**
 * @swagger
 * /api/reminders/{id}/take:
 *   post:
 *     summary: Mark reminder as taken
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [taken, skipped]
 *               notes:
 *                 type: string
 */
router.post('/:id/take', reminderController.markAsTaken);

export default router;
