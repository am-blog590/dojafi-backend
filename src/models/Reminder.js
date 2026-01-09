import { DataTypes } from 'sequelize';
import sequelize from '../config/sequelize.js';

const Reminder = sequelize.define('Reminder', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  medicationId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'medication_id',
    references: {
      model: 'medications',
      key: 'id',
    },
  },
  reminderTime: {
    type: DataTypes.TIME,
    allowNull: false,
    field: 'reminder_time',
    comment: 'Time of day for the reminder (HH:MM:SS)',
  },
  daysOfWeek: {
    type: DataTypes.ARRAY(DataTypes.INTEGER),
    defaultValue: [0, 1, 2, 3, 4, 5, 6],
    field: 'days_of_week',
    comment: '0=Sunday, 1=Monday, ..., 6=Saturday',
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active',
  },
  label: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Optional label like "Morning dose"',
  },
}, {
  tableName: 'reminders',
  underscored: true,
  timestamps: true,
});

export default Reminder;
