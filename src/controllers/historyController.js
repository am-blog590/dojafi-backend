import { Op, Sequelize } from 'sequelize';
import { ReminderHistory, Reminder, Medication } from '../models/index.js';

/**
 * Get reminder history for current user
 * GET /api/history
 */
export const getHistory = async (req, res, next) => {
  try {
    const { startDate, endDate, limit = 50, offset = 0 } = req.query;

    const where = { userId: req.userId };

    // Add date filters if provided
    if (startDate || endDate) {
      where.scheduledAt = {};
      if (startDate) {
        where.scheduledAt[Op.gte] = new Date(startDate);
      }
      if (endDate) {
        where.scheduledAt[Op.lte] = new Date(endDate);
      }
    }

    const { count, rows: history } = await ReminderHistory.findAndCountAll({
      where,
      include: [
        {
          model: Reminder,
          as: 'reminder',
          include: [
            {
              model: Medication,
              as: 'medication',
              attributes: ['id', 'name', 'dosage', 'form', 'color'],
            },
          ],
        },
      ],
      order: [['scheduledAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    res.json({
      success: true,
      data: {
        history,
        pagination: {
          total: count,
          limit: parseInt(limit),
          offset: parseInt(offset),
          hasMore: parseInt(offset) + history.length < count,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get adherence statistics
 * GET /api/history/stats
 */
export const getStats = async (req, res, next) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    startDate.setHours(0, 0, 0, 0);

    const history = await ReminderHistory.findAll({
      where: {
        userId: req.userId,
        scheduledAt: { [Op.gte]: startDate },
      },
      attributes: ['status'],
    });

    const stats = {
      total: history.length,
      taken: history.filter(h => h.status === 'taken').length,
      skipped: history.filter(h => h.status === 'skipped').length,
      missed: history.filter(h => h.status === 'missed').length,
      pending: history.filter(h => h.status === 'pending').length,
    };

    stats.adherenceRate = stats.total > 0
      ? Math.round((stats.taken / stats.total) * 100)
      : 0;

    res.json({
      success: true,
      data: {
        period: `${days} days`,
        startDate: startDate.toISOString().split('T')[0],
        stats,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get history for a specific date
 * GET /api/history/date/:date
 */
export const getByDate = async (req, res, next) => {
  try {
    const { date } = req.params;
    const targetDate = new Date(date);
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    const history = await ReminderHistory.findAll({
      where: {
        userId: req.userId,
        scheduledAt: { [Op.between]: [startOfDay, endOfDay] },
      },
      include: [
        {
          model: Reminder,
          as: 'reminder',
          include: [
            {
              model: Medication,
              as: 'medication',
              attributes: ['id', 'name', 'dosage', 'form', 'color'],
            },
          ],
        },
      ],
      order: [['scheduledAt', 'ASC']],
    });

    res.json({
      success: true,
      data: {
        date,
        history,
      },
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getHistory,
  getStats,
  getByDate,
};
