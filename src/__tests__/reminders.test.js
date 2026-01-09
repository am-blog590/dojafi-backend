const request = require('supertest');
const express = require('express');
const { Reminder, Medication, ReminderHistory } = require('../models');
const reminderController = require('../controllers/reminderController');

// Create a minimal express app for testing
const createTestApp = () => {
  const app = express();
  app.use(express.json());

  // Middleware to set user context
  const authMiddleware = (req, res, next) => {
    req.user = global.createMockUser();
    req.userId = 'user-123';
    next();
  };

  // Reminder routes
  app.get('/api/reminders', authMiddleware, reminderController.getAll);
  app.get('/api/reminders/today', authMiddleware, reminderController.getToday);
  app.get('/api/reminders/:id', authMiddleware, reminderController.getOne);
  app.post('/api/reminders', authMiddleware, reminderController.create);
  app.put('/api/reminders/:id', authMiddleware, reminderController.update);
  app.delete('/api/reminders/:id', authMiddleware, reminderController.remove);
  app.post('/api/reminders/:id/take', authMiddleware, reminderController.markAsTaken);

  // Error handler
  app.use((err, req, res, next) => {
    res.status(500).json({ success: false, message: err.message });
  });

  return app;
};

describe('Reminder Controller', () => {
  let app;

  beforeEach(() => {
    app = createTestApp();
  });

  describe('GET /api/reminders', () => {
    it('should return all reminders for user', async () => {
      const mockReminders = [
        global.createMockReminder({ id: 'rem-1' }),
        global.createMockReminder({ id: 'rem-2' }),
      ];
      Reminder.findAll.mockResolvedValue(mockReminders);

      const response = await request(app).get('/api/reminders');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.reminders).toHaveLength(2);
    });
  });

  describe('GET /api/reminders/:id', () => {
    it('should return a single reminder', async () => {
      const mockReminder = global.createMockReminder();
      Reminder.findOne.mockResolvedValue(mockReminder);

      const response = await request(app).get('/api/reminders/reminder-123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should return 404 if reminder not found', async () => {
      Reminder.findOne.mockResolvedValue(null);

      const response = await request(app).get('/api/reminders/non-existent');

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Rappel non trouvé.');
    });
  });

  describe('POST /api/reminders', () => {
    it('should create a new reminder', async () => {
      const mockMedication = global.createMockMedication();
      const mockReminder = global.createMockReminder();
      
      Medication.findOne.mockResolvedValue(mockMedication);
      Reminder.create.mockResolvedValue(mockReminder);

      const response = await request(app)
        .post('/api/reminders')
        .send({
          medicationId: 'med-123',
          reminderTime: '08:00:00',
          daysOfWeek: [1, 2, 3, 4, 5],
          label: 'Morning dose',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Rappel créé avec succès.');
    });

    it('should return 404 if medication not found', async () => {
      Medication.findOne.mockResolvedValue(null);

      const response = await request(app)
        .post('/api/reminders')
        .send({
          medicationId: 'non-existent',
          reminderTime: '08:00:00',
        });

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Médicament non trouvé.');
    });
  });

  describe('PUT /api/reminders/:id', () => {
    it('should update a reminder', async () => {
      const mockReminder = global.createMockReminder();
      Reminder.findOne.mockResolvedValue(mockReminder);

      const response = await request(app)
        .put('/api/reminders/reminder-123')
        .send({
          reminderTime: '09:00:00',
          label: 'Updated label',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Rappel mis à jour.');
    });

    it('should return 404 if reminder not found', async () => {
      Reminder.findOne.mockResolvedValue(null);

      const response = await request(app)
        .put('/api/reminders/non-existent')
        .send({ reminderTime: '09:00:00' });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/reminders/:id', () => {
    it('should delete a reminder', async () => {
      const mockReminder = global.createMockReminder();
      Reminder.findOne.mockResolvedValue(mockReminder);

      const response = await request(app).delete('/api/reminders/reminder-123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Rappel supprimé.');
    });
  });

  describe('GET /api/reminders/today', () => {
    it('should return today\'s reminders with status', async () => {
      const mockReminders = [
        global.createMockReminder({ id: 'rem-1' }),
      ];
      Reminder.findAll.mockResolvedValue(mockReminders);
      ReminderHistory.findAll.mockResolvedValue([]);

      const response = await request(app).get('/api/reminders/today');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.date).toBeDefined();
      expect(response.body.data.reminders).toBeDefined();
    });
  });

  describe('POST /api/reminders/:id/take', () => {
    it('should mark a reminder as taken', async () => {
      const mockReminder = global.createMockReminder();
      const mockHistory = {
        id: 'history-123',
        reminderId: 'reminder-123',
        userId: 'user-123',
        status: 'taken',
        update: jest.fn().mockResolvedValue(true),
      };

      Reminder.findOne.mockResolvedValue(mockReminder);
      ReminderHistory.findOrCreate.mockResolvedValue([mockHistory, true]);

      const response = await request(app)
        .post('/api/reminders/reminder-123/take')
        .send({ status: 'taken' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Prise enregistrée.');
    });

    it('should return 404 if reminder not found', async () => {
      Reminder.findOne.mockResolvedValue(null);

      const response = await request(app)
        .post('/api/reminders/non-existent/take')
        .send({ status: 'taken' });

      expect(response.status).toBe(404);
    });
  });
});
