const request = require('supertest');
const express = require('express');
const { Medication, Reminder } = require('../models');
const medicationController = require('../controllers/medicationController');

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

  // Medication routes
  app.get('/api/medications', authMiddleware, medicationController.getAll);
  app.get('/api/medications/stats', authMiddleware, medicationController.getStats);
  app.get('/api/medications/:id', authMiddleware, medicationController.getOne);
  app.post('/api/medications', authMiddleware, medicationController.create);
  app.put('/api/medications/:id', authMiddleware, medicationController.update);
  app.delete('/api/medications/:id', authMiddleware, medicationController.remove);

  // Error handler
  app.use((err, req, res, next) => {
    res.status(500).json({ success: false, message: err.message });
  });

  return app;
};

describe('Medication Controller', () => {
  let app;

  beforeEach(() => {
    app = createTestApp();
  });

  describe('GET /api/medications', () => {
    it('should return all medications for user', async () => {
      const mockMedications = [
        global.createMockMedication({ id: 'med-1', name: 'Med 1' }),
        global.createMockMedication({ id: 'med-2', name: 'Med 2' }),
      ];
      Medication.findAll.mockResolvedValue(mockMedications);

      const response = await request(app).get('/api/medications');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.medications).toHaveLength(2);
    });

    it('should return empty array if no medications', async () => {
      Medication.findAll.mockResolvedValue([]);

      const response = await request(app).get('/api/medications');

      expect(response.status).toBe(200);
      expect(response.body.data.medications).toHaveLength(0);
    });
  });

  describe('GET /api/medications/:id', () => {
    it('should return a single medication', async () => {
      const mockMedication = global.createMockMedication();
      Medication.findOne.mockResolvedValue(mockMedication);

      const response = await request(app).get('/api/medications/med-123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.medication).toBeDefined();
    });

    it('should return 404 if medication not found', async () => {
      Medication.findOne.mockResolvedValue(null);

      const response = await request(app).get('/api/medications/non-existent');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Médicament non trouvé.');
    });
  });

  describe('POST /api/medications', () => {
    it('should create a new medication', async () => {
      const mockMedication = global.createMockMedication();
      Medication.create.mockResolvedValue(mockMedication);

      const response = await request(app)
        .post('/api/medications')
        .send({
          name: 'New Medication',
          dosage: '500mg',
          form: 'tablet',
          instructions: 'Take twice daily',
          startDate: '2026-01-01',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Médicament ajouté avec succès.');
    });
  });

  describe('PUT /api/medications/:id', () => {
    it('should update a medication', async () => {
      const mockMedication = global.createMockMedication();
      Medication.findOne.mockResolvedValue(mockMedication);

      const response = await request(app)
        .put('/api/medications/med-123')
        .send({
          name: 'Updated Medication',
          dosage: '1000mg',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Médicament mis à jour.');
    });

    it('should return 404 if medication not found', async () => {
      Medication.findOne.mockResolvedValue(null);

      const response = await request(app)
        .put('/api/medications/non-existent')
        .send({ name: 'Updated' });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/medications/:id', () => {
    it('should delete a medication', async () => {
      const mockMedication = global.createMockMedication();
      Medication.findOne.mockResolvedValue(mockMedication);

      const response = await request(app).delete('/api/medications/med-123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Médicament supprimé.');
      expect(mockMedication.destroy).toHaveBeenCalled();
    });

    it('should return 404 if medication not found', async () => {
      Medication.findOne.mockResolvedValue(null);

      const response = await request(app).delete('/api/medications/non-existent');

      expect(response.status).toBe(404);
    });
  });

  describe('GET /api/medications/stats', () => {
    it('should return medication statistics', async () => {
      Medication.count
        .mockResolvedValueOnce(10) // totalMedications
        .mockResolvedValueOnce(8);  // activeMedications

      const response = await request(app).get('/api/medications/stats');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.totalMedications).toBe(10);
      expect(response.body.data.activeMedications).toBe(8);
    });
  });
});
