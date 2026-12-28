process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_automated_suite_32chars';
process.env.MONGO_URI = 'mongodb://localhost:27017/interntrack_test';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const app = require('../app');
const { validateEnv } = require('../config/env');
const { errorHandler } = require('../middleware/errorMiddleware');

describe('InternTrack Health, Env & Auth API', () => {
  const validUserId = new mongoose.Types.ObjectId();

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('GET /api/health & 404 handling', () => {
    test('returns 200 and service status for /api/health', async () => {
      const res = await request(app).get('/api/health');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.service).toBe('InternTrack API');
    });

    test('returns 404 JSON for unknown route', async () => {
      const res = await request(app).get('/api/does-not-exist');
      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Environment validation', () => {
    test('throws descriptive error when required env vars are missing', () => {
      const prevMongo = process.env.MONGO_URI;
      delete process.env.MONGO_URI;
      expect(() => validateEnv()).toThrow(/MONGO_URI/);
      process.env.MONGO_URI = prevMongo;
    });

    test('throws error in production when JWT_SECRET is shorter than 32 chars', () => {
      const prevEnv = process.env.NODE_ENV;
      const prevSecret = process.env.JWT_SECRET;
      process.env.NODE_ENV = 'production';
      process.env.JWT_SECRET = 'short-secret';
      expect(() => validateEnv()).toThrow(/32 characters/);
      process.env.NODE_ENV = prevEnv;
      process.env.JWT_SECRET = prevSecret;
    });
  });

  describe('Security & Error Middleware', () => {
    test('rejects disallowed CORS origin with 403 instead of 500', async () => {
      const res = await request(app)
        .get('/api/health')
        .set('Origin', 'https://evil.example.com');
      expect(res.statusCode).toBe(403);
      expect(res.body.success).toBe(false);
    });

    test('rejects malformed JSON body with 400', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('{"bad json');
      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/malformed json/i);
    });

    test('maps Mongoose CastError, duplicate key, ValidationError, and JWT errors', () => {
      const mockRes = () => {
        const res = {};
        res.status = jest.fn().mockReturnValue(res);
        res.json = jest.fn().mockReturnValue(res);
        return res;
      };

      const r1 = mockRes();
      errorHandler({ name: 'CastError', path: '_id' }, {}, r1, () => {});
      expect(r1.status).toHaveBeenCalledWith(400);

      const r2 = mockRes();
      errorHandler({ code: 11000, keyValue: { email: 'a@b.com' } }, {}, r2, () => {});
      expect(r2.status).toHaveBeenCalledWith(409);

      const r3 = mockRes();
      errorHandler(
        { name: 'ValidationError', errors: { name: { path: 'name', message: 'Required' } } },
        {},
        r3,
        () => {}
      );
      expect(r3.status).toHaveBeenCalledWith(400);

      const r4 = mockRes();
      errorHandler({ name: 'JsonWebTokenError' }, {}, r4, () => {});
      expect(r4.status).toHaveBeenCalledWith(401);

      const r5 = mockRes();
      errorHandler({ name: 'TokenExpiredError' }, {}, r5, () => {});
      expect(r5.status).toHaveBeenCalledWith(401);
    });
  });

  describe('User Model Password Hashing & Schema Validation', () => {
    test('hashes password with bcrypt, verifies comparePassword, and strips secret in toJSON', async () => {
      const user = new User({
        name: 'Alex Student',
        email: 'Alex.Dev+intern@Gmail.com',
        password: 'StrongPassword123',
      });

      // Invoke Mongoose pre('save') hook directly
      await new Promise((resolve, reject) => {
        user.schema.s.hooks.execPre('save', user, (err) => (err ? reject(err) : resolve()));
      });

      expect(user.password).not.toBe('StrongPassword123');
      expect(user.password.startsWith('$2')).toBe(true);
      expect(await user.comparePassword('StrongPassword123')).toBe(true);
      expect(await user.comparePassword('WrongPassword')).toBe(false);

      const json = user.toJSON();
      expect(json.password).toBeUndefined();
      expect(json.__v).toBeUndefined();
      expect(json.email).toBe('alex.dev+intern@gmail.com');
    });

    test('rejects javascript: URL in portfolioUrl at schema level', () => {
      const user = new User({
        name: 'Alex Student',
        email: 'alex@uni.edu',
        password: 'password123',
        portfolioUrl: 'javascript:alert(1)',
      });
      const err = user.validateSync();
      expect(err.errors.portfolioUrl).toBeDefined();
    });
  });

  describe('POST /api/auth/register', () => {
    test('rejects invalid registration payload with 400 and field errors', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'A',
        email: 'not-an-email',
        password: '123',
      });
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(Array.isArray(res.body.errors)).toBe(true);
      expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
    });

    test('rejects duplicate email registration with 409', async () => {
      jest.spyOn(User, 'findOne').mockResolvedValue({ _id: validUserId, email: 'alex@uni.edu' });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Alex Student',
        email: 'alex@uni.edu',
        password: 'password123',
      });
      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/already exists/i);
    });

    test('creates user, returns JWT, and never exposes password', async () => {
      jest.spyOn(User, 'findOne').mockResolvedValue(null);
      jest.spyOn(User, 'create').mockImplementation(async (data) => {
        const doc = new User({ ...data, _id: validUserId });
        return doc;
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Alex Student',
        email: 'alex@uni.edu',
        password: 'password123',
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(typeof res.body.token).toBe('string');
      expect(res.body.user.email).toBe('alex@uni.edu');
      expect(res.body.user.password).toBeUndefined();
    });
  });

  describe('POST /api/auth/login', () => {
    test('returns 401 when user does not exist', async () => {
      jest.spyOn(User, 'findOne').mockReturnValue({
        select: jest.fn().mockResolvedValue(null),
      });

      const res = await request(app).post('/api/auth/login').send({
        email: 'missing@uni.edu',
        password: 'password123',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test('returns 401 for incorrect password', async () => {
      jest.spyOn(User, 'findOne').mockReturnValue({
        select: jest.fn().mockResolvedValue({
          _id: validUserId,
          email: 'alex@uni.edu',
          comparePassword: jest.fn().mockResolvedValue(false),
        }),
      });

      const res = await request(app).post('/api/auth/login').send({
        email: 'alex@uni.edu',
        password: 'wrongpassword',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test('returns 200 and JWT for valid credentials', async () => {
      const mockUser = {
        _id: validUserId,
        name: 'Alex Student',
        email: 'alex@uni.edu',
        comparePassword: jest.fn().mockResolvedValue(true),
        toJSON: () => ({ _id: validUserId, name: 'Alex Student', email: 'alex@uni.edu' }),
      };
      jest.spyOn(User, 'findOne').mockReturnValue({
        select: jest.fn().mockResolvedValue(mockUser),
      });

      const res = await request(app).post('/api/auth/login').send({
        email: 'alex@uni.edu',
        password: 'password123',
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeTruthy();
      expect(res.body.user.password).toBeUndefined();
    });
  });

  describe('Protected Auth Routes', () => {
    test('returns 401 when Authorization header is missing', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test('returns 401 for expired JWT', async () => {
      const expiredToken = jwt.sign({ id: validUserId }, process.env.JWT_SECRET, {
        expiresIn: '-10s',
      });
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`);

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toMatch(/expired/i);
    });

    test('returns 200 with authenticated user on GET /api/auth/me', async () => {
      const token = jwt.sign({ id: validUserId }, process.env.JWT_SECRET, { expiresIn: '1h' });
      jest.spyOn(User, 'findById').mockReturnValue({
        select: jest.fn().mockResolvedValue({
          _id: validUserId,
          name: 'Alex Student',
          email: 'alex@uni.edu',
        }),
      });

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe('alex@uni.edu');
    });

    test('updates allowed profile fields via PUT /api/auth/profile', async () => {
      const token = jwt.sign({ id: validUserId }, process.env.JWT_SECRET, { expiresIn: '1h' });
      jest.spyOn(User, 'findById').mockReturnValue({
        select: jest.fn().mockResolvedValue({ _id: validUserId, name: 'Alex' }),
      });
      jest.spyOn(User, 'findByIdAndUpdate').mockReturnValue({
        select: jest.fn().mockResolvedValue({
          _id: validUserId,
          name: 'Alex Updated',
          university: 'IIT Madras',
          graduationYear: 2027,
        }),
      });

      const res = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Alex Updated',
          university: 'IIT Madras',
          graduationYear: 2027,
          portfolioUrl: 'https://alex.dev',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.user.university).toBe('IIT Madras');
    });

    test('returns 401 when token is missing after Bearer prefix or invalid', async () => {
      const r1 = await request(app).get('/api/auth/me').set('Authorization', 'Bearer ');
      expect(r1.statusCode).toBe(401);

      const r2 = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not.a.jwt');
      expect(r2.statusCode).toBe(401);
    });

    test('returns 401 when JWT user no longer exists', async () => {
      const token = jwt.sign({ id: validUserId }, process.env.JWT_SECRET, { expiresIn: '1h' });
      jest.spyOn(User, 'findById').mockReturnValue({
        select: jest.fn().mockResolvedValue(null),
      });
      const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
      expect(res.statusCode).toBe(401);
    });

    test('logs out authenticated user cleanly via POST /api/auth/logout', async () => {
      const token = jwt.sign({ id: validUserId }, process.env.JWT_SECRET, { expiresIn: '1h' });
      jest.spyOn(User, 'findById').mockReturnValue({
        select: jest.fn().mockResolvedValue({ _id: validUserId, name: 'Alex' }),
      });
      const res = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${token}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    test('validates and updates password via PUT /api/auth/password', async () => {
      const token = jwt.sign({ id: validUserId }, process.env.JWT_SECRET, { expiresIn: '1h' });
      jest.spyOn(User, 'findById')
        .mockReturnValueOnce({ select: jest.fn().mockResolvedValue({ _id: validUserId }) })
        .mockReturnValueOnce({
          select: jest.fn().mockResolvedValue({
            _id: validUserId,
            comparePassword: jest.fn().mockResolvedValue(false),
          }),
        });

      const rWrong = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({ currentPassword: 'wrong', newPassword: 'newpassword123' });
      expect(rWrong.statusCode).toBe(401);

      jest.spyOn(User, 'findById')
        .mockReturnValueOnce({ select: jest.fn().mockResolvedValue({ _id: validUserId }) })
        .mockReturnValueOnce({
          select: jest.fn().mockResolvedValue({
            _id: validUserId,
            comparePassword: jest.fn().mockResolvedValue(true),
            save: jest.fn().mockResolvedValue(true),
          }),
        });

      const rSame = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({ currentPassword: 'password123', newPassword: 'password123' });
      expect(rSame.statusCode).toBe(400);

      const mockSave = jest.fn().mockResolvedValue(true);
      const userDoc = {
        _id: validUserId,
        password: 'old',
        comparePassword: jest.fn().mockResolvedValue(true),
        save: mockSave,
      };
      jest.spyOn(User, 'findById')
        .mockReturnValueOnce({ select: jest.fn().mockResolvedValue({ _id: validUserId }) })
        .mockReturnValueOnce({ select: jest.fn().mockResolvedValue(userDoc) });

      const rOk = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({ currentPassword: 'password123', newPassword: 'newpassword456' });
      expect(rOk.statusCode).toBe(200);
      expect(userDoc.password).toBe('newpassword456');
      expect(mockSave).toHaveBeenCalledTimes(1);
    });

    test('preserves email dots and plus tags while lowercasing on register', async () => {
      jest.spyOn(User, 'findOne').mockResolvedValue(null);
      jest.spyOn(User, 'create').mockImplementation(async (data) => new User({ ...data, _id: validUserId }));

      const res = await request(app).post('/api/auth/register').send({
        name: 'Alex Student',
        email: 'Alex.Dev+jobs@gmail.com',
        password: 'password123',
      });
      expect(res.statusCode).toBe(201);
      expect(res.body.user.email).toBe('alex.dev+jobs@gmail.com');
    });
  });
});
