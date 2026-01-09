import sequelize from '../config/sequelize.js';
import User from './User.js';
import Medication from './Medication.js';
import Reminder from './Reminder.js';
import ReminderHistory from './ReminderHistory.js';

// Define associations

// User -> Medications (One-to-Many)
User.hasMany(Medication, {
  foreignKey: 'userId',
  as: 'medications',
  onDelete: 'CASCADE',
});
Medication.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

// Medication -> Reminders (One-to-Many)
Medication.hasMany(Reminder, {
  foreignKey: 'medicationId',
  as: 'reminders',
  onDelete: 'CASCADE',
});
Reminder.belongsTo(Medication, {
  foreignKey: 'medicationId',
  as: 'medication',
});

// User -> ReminderHistory (One-to-Many)
User.hasMany(ReminderHistory, {
  foreignKey: 'userId',
  as: 'reminderHistory',
  onDelete: 'CASCADE',
});
ReminderHistory.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

// Reminder -> ReminderHistory (One-to-Many)
Reminder.hasMany(ReminderHistory, {
  foreignKey: 'reminderId',
  as: 'history',
  onDelete: 'CASCADE',
});
ReminderHistory.belongsTo(Reminder, {
  foreignKey: 'reminderId',
  as: 'reminder',
});

// Export all models and sequelize instance
export {
  sequelize,
  User,
  Medication,
  Reminder,
  ReminderHistory,
};
