import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

let api;
before(async () => { api = await startServer(); });
after(() => api.close());

const login = async (email) => {
  const res = await api.request('/auth/login', { body: { email, password: 'ChangeMe123!' } });
  return api.cookieHeader(res);
};

test('GET /auth/me needs an access cookie', async () => {
  assert.equal((await api.request('/auth/me')).status, 401);
});

test('GET /auth/me returns the signed-in user', async () => {
  const cookies = await login('admin@dpercp.test');
  const res = await api.request('/auth/me', { cookies });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).user.role, 'admin');
});

test('bearer tokens are not accepted', async () => {
  const res = await api.request('/auth/me', {
    headers: { Authorization: 'Bearer invalid' },
  });
  assert.equal(res.status, 401);
});

test('an invalid access cookie is rejected', async () => {
  const res = await api.request('/auth/me', {
    cookies: 'dpercp_access=invalid',
  });
  assert.equal(res.status, 401);
});
