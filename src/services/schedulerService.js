import cron from 'node-cron';
import { Op } from 'sequelize';
import { Reminder, Medication, ReminderHistory, User } from '../models/index.js';
import * as notificationService from './notificationService.js';

/**
 * Check if a reminder should be triggered now
 * @param {object} reminder - Reminder object
 * @param {Date} now - Current date/time
 */
const shouldTriggerReminder = (reminder, now) => {
  const dayOfWeek = now.getDay();
  
  // Check if today is in the reminder's days
  if (!reminder.daysOfWeek.includes(dayOfWeek)) {
    return false;
  }

  // Check the time (with a 1-minute window)
  const [hours, minutes] = reminder.reminderTime.split(':').map(Number);
  const reminderMinutes = hours * 60 + minutes;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return reminderMinutes === nowMinutes;
};

/**
 * Process due reminders and send notifications
 */
export const processReminders = async () => {
  try {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    // Get all active reminders with their medications and users
    const reminders = await Reminder.findAll({
      where: { isActive: true },
      include: [
        {
          model: Medication,
          as: 'medication',
          where: { isActive: true },
          required: true,
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'pushToken', 'email', 'timezone'],
            },
          ],
        },
      ],
    });

    for (const reminder of reminders) {
      // Check if this reminder should trigger now
      if (!shouldTriggerReminder(reminder, now)) {
        continue;
      }

      const user = reminder.medication.user;

      // Check if we already created history for this reminder today
      const existingHistory = await ReminderHistory.findOne({
        where: {
          reminderId: reminder.id,
          scheduledAt: { [Op.between]: [startOfDay, endOfDay] },
        },
      });

      if (!existingHistory) {
        // Create history entry
        await ReminderHistory.create({
          userId: user.id,
          reminderId: reminder.id,
          scheduledAt: now,
          status: 'pending',
        });

        // Send notification (Push and/or Email)
        await notificationService.sendMedicationReminder(
          user.id,
          reminder.medication.name,
          reminder.medication.dosage,
          reminder.id
        );
        console.log(`📤 Notification sent for reminder ${reminder.id}`);
      }
    }
  } catch (error) {
    console.error('Error processing reminders:', error);
  }
};

/**
 * Mark missed reminders from previous day
 */
export const markMissedReminders = async () => {
  try {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    const endOfYesterday = new Date(yesterday);
    endOfYesterday.setHours(23, 59, 59, 999);

    // Update pending reminders from yesterday to missed
    const result = await ReminderHistory.update(
      { status: 'missed' },
      {
        where: {
          status: 'pending',
          scheduledAt: { [Op.between]: [yesterday, endOfYesterday] },
        },
      }
    );

    if (result[0] > 0) {
      console.log(`📊 Marked ${result[0]} reminders as missed`);
    }
  } catch (error) {
    console.error('Error marking missed reminders:', error);
  }
};

/**
 * Start the scheduler
 */
export const start = () => {
  // Run every minute to check for due reminders
  cron.schedule('* * * * *', () => {
    console.log('⏰ Checking for due reminders...');
    processReminders();
  });

  // Run at midnight to mark missed reminders
  cron.schedule('0 0 * * *', () => {
    console.log('🌙 Marking missed reminders from yesterday...');
    markMissedReminders();
  });

  console.log('📅 Scheduler started');
};

export default {
  start,
  processReminders,
  markMissedReminders,
};
