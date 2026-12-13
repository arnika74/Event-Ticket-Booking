import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { authenticate } from '../../src/middleware/authenticate';
import { errorHandler } from '../../src/middleware/errorHandler';
import { requireAdmin } from '../../src/middleware/requireAdmin';

process.env.JWT_SECRET = 'test-secret';

const app = express();
app.get('/private', authenticate, (_req, res) => {
  res.json({ user: res.locals.user });
});
app.get('/admin', authenticate, requireAdmin, (_req, res) => {
  res.json({ ok: true });
});
app.use(errorHandler);

const payload = { sub: 'user-1', role: 'user' };
const tokenFor = (role: string) => jwt.sign({ ...payload, role }, 'test-secret');
const get = (path: string, token: string) =>
  request(app).get(path).set('Authorization', `Bearer ${token}`);

describe('authentication middleware', () => {
  it('rejects a request without a token', async () => {
    const response = await request(app).get('/private');
    expect(response.status).toBe(401);
  });

  it.each([
    ['malformed', 'abc'],
    ['wrongly signed', jwt.sign(payload, 'other-secret')],
    ['expired', jwt.sign(payload, 'test-secret', { expiresIn: -10 })],
  ])('rejects a %s token', async (_name, token) => {
    const response = await get('/private', token);
    expect(response.status).toBe(401);
  });

  it('makes the user available for a valid token', async () => {
    const response = await get('/private', tokenFor('user'));
    expect(response.body.user).toEqual({ id: 'user-1', role: 'user' });
  });

  it('blocks a normal user from admin routes', async () => {
    const response = await get('/admin', tokenFor('user'));
    expect(response.status).toBe(403);
  });

  it('allows an admin', async () => {
    const response = await get('/admin', tokenFor('admin'));
    expect(response.status).toBe(200);
  });
});