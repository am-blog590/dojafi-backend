const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const authController = require('../controllers/authController');

// Create a minimal express app for testing
const createTestApp = () => {
  const app = express();
  app.use(express.json());

  // Auth routes
  app.post('/api/auth/register', authController.register);
  app.post('/api/auth/login', authController.login);
  app.get('/api/auth/me', (req, res, next) => {
    req.user = global.createMockUser();
    req.userId = 'user-123';
    next();
  }, authController.getMe);
  app.put('/api/auth/profile', (req, res, next) => {
    req.user = global.createMockUser();
    req.userId = 'user-123';
    next();
  }, authController.updateProfile);
  app.put('/api/auth/password', (req, res, next) => {
    req.user = global.createMockUser();
    req.userId = 'user-123';
    next();
  }, authController.changePassword);

  // Error handler
  app.use((err, req, res, next) => {
    res.status(500).json({ success: false, message: err.message });
  });

  return app;
};

describe('Auth Controller', () => {
  let app;

  beforeEach(() => {
    app = createTestApp();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const mockUser = global.createMockUser();
      User.findOne.mockResolvedValue(null); // No existing user
      User.create.mockResolvedValue(mockUser);

      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'newuser@example.com',
          password: 'password123',
          firstName: 'New',
          lastName: 'User',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Inscription réussie.');
      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.user).toBeDefined();
    });

    it('should return 400 if email already exists', async () => {
      User.findOne.mockResolvedValue(global.createMockUser());

      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'existing@example.com',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Un compte avec cet email existe déjà.');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with valid credentials', async () => {
      const mockUser = global.createMockUser();
      User.findOne.mockResolvedValue(mockUser);

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'correctpassword',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Connexion réussie.');
      expect(response.body.data.token).toBeDefined();
    });

    it('should return 401 for non-existent user', async () => {
      User.findOne.mockResolvedValue(null);

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Email ou mot de passe incorrect.');
    });

    it('should return 401 for incorrect password', async () => {
      const mockUser = global.createMockUser({
        comparePassword: jest.fn().mockResolvedValue(false),
      });
      User.findOne.mockResolvedValue(mockUser);

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return current user profile', async () => {
      const response = await request(app)
        .get('/api/auth/me');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toBeDefined();
    });
  });

  describe('PUT /api/auth/profile', () => {
    it('should update user profile', async () => {
      const response = await request(app)
        .put('/api/auth/profile')
        .send({
          firstName: 'Updated',
          lastName: 'Name',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Profil mis à jour.');
    });
  });

  describe('PUT /api/auth/password', () => {
    it('should change password successfully', async () => {
      const response = await request(app)
        .put('/api/auth/password')
        .send({
          currentPassword: 'currentpassword',
          newPassword: 'newpassword123',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Mot de passe modifié avec succès.');
    });

    it('should return 400 for incorrect current password', async () => {
      // Override the mock user with incorrect password comparison
      const appWithBadPassword = express();
      appWithBadPassword.use(express.json());
      appWithBadPassword.put('/api/auth/password', (req, res, next) => {
        req.user = global.createMockUser({
          comparePassword: jest.fn().mockResolvedValue(false),
        });
        req.userId = 'user-123';
        next();
      }, authController.changePassword);

      const response = await request(appWithBadPassword)
        .put('/api/auth/password')
        .send({
          currentPassword: 'wrongpassword',
          newPassword: 'newpassword123',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});
