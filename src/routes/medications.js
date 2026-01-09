import express from 'express';
import medicationController from '../controllers/medicationController.js';
import auth from '../middleware/auth.js';
import { validate, medicationRules } from '../middleware/validation.js';

const router = express.Router();

// All routes require authentication
router.use(auth);

/**
 * @swagger
 * /api/medications:
 *   get:
 *     summary: Get all medications
 *     tags: [Medications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of medications
 */
router.get('/', medicationController.getAll);

/**
 * @swagger
 * /api/medications/stats:
 *   get:
 *     summary: Get medication statistics
 *     tags: [Medications]
 *     security:
 *       - bearerAuth: []
 */
router.get('/stats', medicationController.getStats);

/**
 * @swagger
 * /api/medications/{id}:
 *   get:
 *     summary: Get a medication by ID
 *     tags: [Medications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 */
router.get('/:id', medicationController.getOne);

/**
 * @swagger
 * /api/medications:
 *   post:
 *     summary: Create a new medication
 *     tags: [Medications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - dosage
 *               - startDate
 *             properties:
 *               name:
 *                 type: string
 *               dosage:
 *                 type: string
 *               form:
 *                 type: string
 *               instructions:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *               color:
 *                 type: string
 */
router.post('/', medicationRules, validate, medicationController.create);

/**
 * @swagger
 * /api/medications/{id}:
 *   put:
 *     summary: Update a medication
 *     tags: [Medications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 */
router.put('/:id', medicationController.update);

/**
 * @swagger
 * /api/medications/{id}:
 *   delete:
 *     summary: Delete a medication
 *     tags: [Medications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 */
router.delete('/:id', medicationController.remove);

export default router;
