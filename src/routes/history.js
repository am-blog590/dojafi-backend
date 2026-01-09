import express from 'express';
import historyController from '../controllers/historyController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(auth);

/**
 * @swagger
 * /api/history:
 *   get:
 *     summary: Get reminder history
 *     tags: [History]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 */
router.get('/', historyController.getHistory);

/**
 * @swagger
 * /api/history/stats:
 *   get:
 *     summary: Get adherence statistics
 *     tags: [History]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 7
 */
router.get('/stats', historyController.getStats);

/**
 * @swagger
 * /api/history/date/{date}:
 *   get:
 *     summary: Get history for a specific date
 *     tags: [History]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 */
router.get('/date/:date', historyController.getByDate);

export default router;
