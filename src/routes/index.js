import express from 'express';
import authRoutes from './auth.js';
import medicationRoutes from './medications.js';
import reminderRoutes from './reminders.js';
import historyRoutes from './history.js';

const router = express.Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/medications', medicationRoutes);
router.use('/reminders', reminderRoutes);
router.use('/history', historyRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Dojafi API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;
