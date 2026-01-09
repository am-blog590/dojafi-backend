import { DataTypes } from 'sequelize';
import sequelize from '../config/sequelize.js';

const ReminderHistory = sequelize.define('ReminderHistory', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'user_id',
    references: {
      model: 'users',
      key: 'id',
    },
  },
  reminderId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'reminder_id',
    references: {
      model: 'reminders',
      key: 'id',
    },
  },
  scheduledAt: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'scheduled_at',
    comment: 'When the reminder was scheduled',
  },
  takenAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'taken_at',
    comment: 'When the medication was actually taken',
  },
  status: {
    type: DataTypes.ENUM('pending', 'taken', 'skipped', 'missed'),
    defaultValue: 'pending',
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Optional notes',
  },
}, {
  tableName: 'reminder_history',
  underscored: true,
  timestamps: true,
  updatedAt: false,
});

export default ReminderHistory;
