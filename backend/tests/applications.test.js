process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_automated_suite_32chars';
process.env.MONGO_URI = 'mongodb://localhost:27017/interntrack_test';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const { Application } = require('../models/Application');
const app = require('../app');

function makeQueryChain(resolvedValue) {
  const chain = {
    sort: jest.fn(() => chain),
    skip: jest.fn(() => chain),
    limit: jest.fn(() => chain),
    lean: jest.fn().mockResolvedValue(resolvedValue),
  };
  return chain;
}

describe('InternTrack Applications CRUD & Analytics API', () => {
  const userId = new mongoose.Types.ObjectId();
  const appId = new mongoose.Types.ObjectId();
  const authToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '1h' });

  beforeEach(() => {
    jest.spyOn(User, 'findById').mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: userId,
        name: 'Alex Student',
        email: 'alex@uni.edu',
      }),
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('blocks unauthorized access to /api/applications', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.statusCode).toBe(401);
  });

  test('validates required fields when creating an application', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ company: '', role: '', applicationUrl: 'not-a-url' });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(2);
  });

  test('creates a new application with initial statusHistory', async () => {
    let createdPayload;
    jest.spyOn(Application, 'create').mockImplementation(async (payload) => {
      createdPayload = payload;
      return { _id: appId, ...payload };
    });

    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        company: 'Frigga',
        role: 'Full-Stack Intern',
        type: 'Internship',
        status: 'Applied',
        workMode: 'Remote',
        location: 'Chennai',
        applicationUrl: 'https://frigga.ai/careers',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.company).toBe('Frigga');
    expect(createdPayload.user.toString()).toBe(userId.toString());
    expect(createdPayload.statusHistory).toHaveLength(1);
    expect(createdPayload.statusHistory[0].status).toBe('Applied');
  });

  test('lists applications with search, status filter, and pagination metadata', async () => {
    const sampleApps = [
      { _id: appId, company: 'Stripe', role: 'SWE Intern', status: 'Interview' },
    ];
    const findSpy = jest
      .spyOn(Application, 'find')
      .mockReturnValue(makeQueryChain(sampleApps));
    jest.spyOn(Application, 'countDocuments').mockResolvedValue(15);

    const res = await request(app)
      .get('/api/applications?search=Stripe&status=Interview&page=2&limit=5')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination).toEqual({
      total: 15,
      page: 2,
      limit: 5,
      totalPages: 3,
      hasNextPage: true,
      hasPrevPage: true,
    });
    expect(findSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        user: userId,
        status: 'Interview',
        $or: expect.any(Array),
      })
    );
  });

  test('rejects invalid Mongo ObjectId with 400', async () => {
    const res = await request(app)
      .get('/api/applications/invalid-id-123')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/invalid application id/i);
  });

  test('returns 404 when getting a nonexistent application', async () => {
    jest.spyOn(Application, 'findOne').mockResolvedValue(null);

    const res = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(404);
  });

  test('updates application and appends statusHistory when status changes', async () => {
    const doc = {
      _id: appId,
      user: userId,
      company: 'Stripe',
      role: 'SWE Intern',
      status: 'Applied',
      statusHistory: [{ status: 'Applied', changedAt: new Date(), note: 'Application created' }],
      save: jest.fn().mockResolvedValue(true),
    };
    jest.spyOn(Application, 'findOne').mockResolvedValue(doc);

    const res = await request(app)
      .put(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'Interview', interviewTime: '10:30 AM IST' });

    expect(res.statusCode).toBe(200);
    expect(doc.status).toBe('Interview');
    expect(doc.interviewTime).toBe('10:30 AM IST');
    expect(doc.statusHistory).toHaveLength(2);
    expect(doc.statusHistory[1].status).toBe('Interview');
    expect(doc.save).toHaveBeenCalledTimes(1);
  });

  test('deletes application belonging to the authenticated user', async () => {
    jest.spyOn(Application, 'findOneAndDelete').mockResolvedValue({ _id: appId });

    const res = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.id).toBe(appId.toString());
  });

  test('returns aggregated dashboard statistics with true upcomingInterviewsCount', async () => {
    jest
      .spyOn(Application, 'aggregate')
      .mockResolvedValueOnce([
        { _id: 'Applied', count: 4 },
        { _id: 'Shortlisted', count: 2 },
        { _id: 'Interview', count: 3 },
        { _id: 'Selected', count: 1 },
      ])
      .mockResolvedValueOnce([{ _id: 'Internship', count: 10 }])
      .mockResolvedValueOnce([]);

    jest
      .spyOn(Application, 'find')
      .mockReturnValueOnce(makeQueryChain([{ _id: appId, company: 'Stripe', role: 'SWE Intern' }]))
      .mockReturnValueOnce(makeQueryChain([{ _id: appId, company: 'Google', interviewDate: new Date() }]))
      .mockReturnValueOnce(makeQueryChain([]));
    const countSpy = jest.spyOn(Application, 'countDocuments').mockResolvedValue(8);

    const res = await request(app)
      .get('/api/applications/stats/dashboard')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.summary).toEqual({
      total: 10,
      applied: 4,
      shortlisted: 2,
      interviews: 3,
      offers: 1,
      rejected: 0,
      upcomingInterviewsCount: 8,
      responseRate: 60,
    });
    expect(countSpy).toHaveBeenCalledWith(
      expect.objectContaining({ status: { $ne: 'Rejected' } })
    );
    expect(res.body.data.monthlyTrend).toHaveLength(6);
    expect(res.body.data.statusBreakdown).toHaveLength(5);
  });

  test('validates sort allowlist and non-string search query param', async () => {
    const rBadSort = await request(app)
      .get('/api/applications?sort=bogus')
      .set('Authorization', `Bearer ${authToken}`);
    expect(rBadSort.statusCode).toBe(400);

    const rBadSearch = await request(app)
      .get('/api/applications?search[]=a&search[]=b')
      .set('Authorization', `Bearer ${authToken}`);
    expect(rBadSearch.statusCode).toBe(400);
  });

  test('uses aggregation with nulls-last sorting for sort=deadline and sort=interview', async () => {
    const aggSpy = jest.spyOn(Application, 'aggregate').mockResolvedValue([
      {
        data: [{ _id: appId, company: 'Linear', deadlineDate: new Date() }],
        meta: [{ total: 1 }],
      },
    ]);

    const res = await request(app)
      .get('/api/applications?sort=deadline&priority=High')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.total).toBe(1);
    expect(aggSpy).toHaveBeenCalledTimes(1);
    const pipeline = aggSpy.mock.calls[0][0];
    expect(pipeline[0].$match.priority).toBe('High');
    expect(pipeline[1].$addFields.hasSortDate).toBeDefined();
  });

  test('preserves appliedDate when empty string is sent on update and clears deadlineDate', async () => {
    const originalDate = new Date('2026-12-01T00:00:00.000Z');
    const doc = {
      _id: appId,
      user: userId,
      company: 'Stripe',
      role: 'SWE Intern',
      status: 'Applied',
      appliedDate: originalDate,
      deadlineDate: new Date('2026-12-30T00:00:00.000Z'),
      statusHistory: [],
      save: jest.fn().mockResolvedValue(true),
    };
    jest.spyOn(Application, 'findOne').mockResolvedValue(doc);

    const res = await request(app)
      .put(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ appliedDate: '', deadlineDate: '' });

    expect(res.statusCode).toBe(200);
    expect(doc.appliedDate).toBe(originalDate);
    expect(doc.deadlineDate).toBeNull();
  });

  test('returns 404 when deleting a nonexistent application', async () => {
    jest.spyOn(Application, 'findOneAndDelete').mockResolvedValue(null);
    const res = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(404);
  });

  test('rejects unsafe URLs and invalid contactEmail at Mongoose schema level', () => {
    const bad = new Application({
      user: userId,
      company: 'TestCo',
      role: 'Intern',
      applicationUrl: 'javascript:alert(1)',
      contactEmail: 'not-an-email',
    });
    const err = bad.validateSync();
    expect(err.errors.applicationUrl).toBeDefined();
    expect(err.errors.contactEmail).toBeDefined();
  });
});
