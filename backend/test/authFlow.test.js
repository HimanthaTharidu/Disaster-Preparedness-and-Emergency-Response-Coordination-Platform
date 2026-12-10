import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

let api;
before(async () => { api = await startServer(); });
after(() => api.close());

test('an operator signs in, works, refreshes and signs out', async () => {
  const loginResponse = await api.request('/auth/login', {
    body: { email: 'operator@dpercp.test', password: 'ChangeMe123!' },
  });
  const loginCookies = api.cookieHeader(loginResponse);

  assert.equal((await api.request('/auth/me', { cookies: loginCookies })).status, 200);
  assert.equal((await api.request('/incidents', { cookies: loginCookies })).status, 200);

  const refreshResponse = await api.request('/auth/refresh', {
    cookies: loginCookies,
    method: 'POST',
  });
  const refreshedCookies = api.cookieHeader(refreshResponse);
  assert.equal(refreshResponse.status, 200);
  assert.equal((await api.request('/shelters', { cookies: refreshedCookies })).status, 200);

  const logoutResponse = await api.request('/auth/logout', {
    cookies: refreshedCookies,
    method: 'POST',
  });
  assert.equal(logoutResponse.status, 204);
  assert.equal((await api.request('/auth/refresh', {
    cookies: refreshedCookies,
    method: 'POST',
  })).status, 401);
});

test('a field user is signed in but kept out of operator routes', async () => {
  const response = await api.request('/auth/login', {
    body: { email: 'field@dpercp.test', password: 'ChangeMe123!' },
  });
  const cookies = api.cookieHeader(response);
  assert.equal((await api.request('/auth/me', { cookies })).status, 200);
  assert.equal((await api.request('/incidents', { cookies })).status, 403);
});
