import { Op } from 'sequelize';
import { Reminder, Medication, ReminderHistory, User } from '../models/index.js';

/**
 * Get all reminders for current user
 * GET /api/reminders
 */
export const getAll = async (req, res, next) => {
  try {
    const reminders = await Reminder.findAll({
      include: [
        {
          model: Medication,
          as: 'medication',
          where: { userId: req.userId },
          required: true,
        },
      ],
      order: [['reminderTime', 'ASC']],
    });

    res.json({
      success: true,
      data: { reminders },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single reminder
 * GET /api/reminders/:id
 */
export const getOne = async (req, res, next) => {
  try {
    const reminder = await Reminder.findOne({
      where: { id: req.params.id },
      include: [
        {
          model: Medication,
          as: 'medication',
          where: { userId: req.userId },
          required: true,
        },
      ],
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Rappel non trouvé.',
      });
    }

    res.json({
      success: true,
      data: { reminder },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new reminder
 * POST /api/reminders
 */
export const create = async (req, res, next) => {
  try {
    const { medicationId, reminderTime, daysOfWeek, label } = req.body;

    // Verify medication belongs to user
    const medication = await Medication.findOne({
      where: {
        id: medicationId,
        userId: req.userId,
      },
    });

    if (!medication) {
      return res.status(404).json({
        success: false,
        message: 'Médicament non trouvé.',
      });
    }

    const reminder = await Reminder.create({
      medicationId,
      reminderTime,
      daysOfWeek: daysOfWeek || [0, 1, 2, 3, 4, 5, 6],
      label,
    });

    // Reload with medication
    await reminder.reload({
      include: [{ model: Medication, as: 'medication' }],
    });

    res.status(201).json({
      success: true,
      message: 'Rappel créé avec succès.',
      data: { reminder },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a reminder
 * PUT /api/reminders/:id
 */
export const update = async (req, res, next) => {
  try {
    const reminder = await Reminder.findOne({
      where: { id: req.params.id },
      include: [
        {
          model: Medication,
          as: 'medication',
          where: { userId: req.userId },
          required: true,
        },
      ],
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Rappel non trouvé.',
      });
    }

    const { reminderTime, daysOfWeek, isActive, label } = req.body;

    await reminder.update({
      reminderTime: reminderTime || reminder.reminderTime,
      daysOfWeek: daysOfWeek || reminder.daysOfWeek,
      isActive: isActive !== undefined ? isActive : reminder.isActive,
      label: label !== undefined ? label : reminder.label,
    });

    res.json({
      success: true,
      message: 'Rappel mis à jour.',
      data: { reminder },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a reminder
 * DELETE /api/reminders/:id
 */
export const remove = async (req, res, next) => {
  try {
    const reminder = await Reminder.findOne({
      where: { id: req.params.id },
      include: [
        {
          model: Medication,
          as: 'medication',
          where: { userId: req.userId },
          required: true,
        },
      ],
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Rappel non trouvé.',
      });
    }

    await reminder.destroy();

    res.json({
      success: true,
      message: 'Rappel supprimé.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get today's reminders for current user
 * GET /api/reminders/today
 */
export const getToday = async (req, res, next) => {
  try {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0-6
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    // Get active reminders for today
    const reminders = await Reminder.findAll({
      where: {
        isActive: true,
        daysOfWeek: { [Op.contains]: [dayOfWeek] },
      },
      include: [
        {
          model: Medication,
          as: 'medication',
          where: {
            userId: req.userId,
            isActive: true,
          },
          required: true,
        },
      ],
      order: [['reminderTime', 'ASC']],
    });

    // Get today's history for these reminders
    const reminderIds = reminders.map(r => r.id);
    const history = await ReminderHistory.findAll({
      where: {
        reminderId: { [Op.in]: reminderIds },
        scheduledAt: { [Op.between]: [startOfDay, endOfDay] },
      },
    });

    // Create a map of reminder history
    const historyMap = {};
    history.forEach(h => {
      historyMap[h.reminderId] = h;
    });

    // Combine reminders with their status
    const todayReminders = reminders.map(reminder => {
      const reminderHistory = historyMap[reminder.id];
      return {
        ...reminder.toJSON(),
        todayStatus: reminderHistory ? reminderHistory.status : 'pending',
        takenAt: reminderHistory ? reminderHistory.takenAt : null,
        historyId: reminderHistory ? reminderHistory.id : null,
      };
    });

    res.json({
      success: true,
      data: {
        date: new Date().toISOString().split('T')[0],
        dayOfWeek,
        reminders: todayReminders,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark a reminder as taken
 * POST /api/reminders/:id/take
 */
export const markAsTaken = async (req, res, next) => {
  try {
    const reminder = await Reminder.findOne({
      where: { id: req.params.id },
      include: [
        {
          model: Medication,
          as: 'medication',
          where: { userId: req.userId },
          required: true,
        },
      ],
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Rappel non trouvé.',
      });
    }

    const { notes, status = 'taken' } = req.body;
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    // Find or create today's history entry
    let [historyEntry, created] = await ReminderHistory.findOrCreate({
      where: {
        reminderId: reminder.id,
        userId: req.userId,
        scheduledAt: {
          [Op.between]: [startOfDay, endOfDay],
        },
      },
      defaults: {
        reminderId: reminder.id,
        userId: req.userId,
        scheduledAt: now,
        status: 'pending',
      },
    });

    // Update the status
    await historyEntry.update({
      status,
      takenAt: status === 'taken' ? now : null,
      notes: notes || historyEntry.notes,
    });

    res.json({
      success: true,
      message: status === 'taken' ? 'Prise enregistrée.' : 'Statut mis à jour.',
      data: { history: historyEntry },
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAll,
  getOne,
  create,
  update,
  remove,
  getToday,
  markAsTaken,
};
