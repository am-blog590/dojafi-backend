import { DataTypes } from 'sequelize';
import sequelize from '../config/sequelize.js';

const Medication = sequelize.define('Medication', {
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
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  dosage: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'e.g., "500mg", "2 tablets"',
  },
  form: {
    type: DataTypes.ENUM('tablet', 'capsule', 'liquid', 'injection', 'cream', 'inhaler', 'drops', 'other'),
    defaultValue: 'tablet',
  },
  instructions: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Special instructions like "Take with food"',
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'start_date',
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'end_date',
    comment: 'Null means ongoing treatment',
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active',
  },
  color: {
    type: DataTypes.STRING(7),
    defaultValue: '#4A90D9',
    comment: 'Hex color for UI display',
  },
}, {
  tableName: 'medications',
  underscored: true,
  timestamps: true,
});

export default Medication;
