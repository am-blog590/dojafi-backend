// Jest setup file for backend tests
import { jest } from '@jest/globals';

// Mock Sequelize models
jest.mock('../models', () => {
  const mockUser = {
    findOne: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  };

  const mockMedication = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    count: jest.fn(),
  };

  const mockReminder = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  };

  const mockReminderHistory = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    findOrCreate: jest.fn(),
    create: jest.fn(),
  };

  return {
    User: mockUser,
    Medication: mockMedication,
    Reminder: mockReminder,
    ReminderHistory: mockReminderHistory,
    sequelize: {
      authenticate: jest.fn().mockResolvedValue(true),
      sync: jest.fn().mockResolvedValue(true),
    },
  };
});

// Mock JWT
jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(() => 'mock-jwt-token'),
  verify: jest.fn((token, secret, callback) => {
    if (token === 'valid-token') {
      callback(null, { userId: 'test-user-id' });
    } else {
      callback(new Error('Invalid token'), null);
    }
  }),
}));

// Mock config
jest.mock('../config', () => ({
  default: {
    jwt: {
      secret: 'test-secret',
      expiresIn: '7d',
    },
    database: {
      host: 'localhost',
      port: 5432,
      name: 'test_db',
      user: 'test',
      password: 'test',
    },
  },
}));

// Global test utilities
global.createMockUser = (overrides = {}) => ({
  id: 'user-123',
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
  password: '$2a$10$hashedpassword',
  phone: '+33123456789',
  timezone: 'Europe/Paris',
  pushToken: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  toSafeObject: jest.fn().mockReturnValue({
    id: 'user-123',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
  }),
  comparePassword: jest.fn().mockResolvedValue(true),
  update: jest.fn().mockResolvedValue(true),
  save: jest.fn().mockResolvedValue(true),
  ...overrides,
});

global.createMockMedication = (overrides = {}) => ({
  id: 'med-123',
  userId: 'user-123',
  name: 'Test Medication',
  dosage: '500mg',
  form: 'tablet',
  instructions: 'Take with food',
  startDate: new Date(),
  endDate: null,
  isActive: true,
  color: '#4A90D9',
  createdAt: new Date(),
  updatedAt: new Date(),
  toJSON: jest.fn().mockReturnThis(),
  update: jest.fn().mockResolvedValue(true),
  destroy: jest.fn().mockResolvedValue(true),
  ...overrides,
});

global.createMockReminder = (overrides = {}) => ({
  id: 'reminder-123',
  medicationId: 'med-123',
  reminderTime: '08:00:00',
  daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
  label: 'Morning dose',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  medication: global.createMockMedication(),
  toJSON: jest.fn().mockReturnThis(),
  update: jest.fn().mockResolvedValue(true),
  destroy: jest.fn().mockResolvedValue(true),
  reload: jest.fn().mockResolvedValue(true),
  ...overrides,
});

// Reset all mocks before each test
beforeEach(() => {
  jest.clearAllMocks();
});
