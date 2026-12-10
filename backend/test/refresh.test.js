import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

let api;
before(async () => { api = await startServer(); });
after(() => api.close());

const login = async () => {
  const response = await api.request('/auth/login', {
    body: { email: 'field@dpercp.test', password: 'ChangeMe123!' },
  });
  return { response, cookies: api.cookieHeader(response) };
};

test('refresh rotates the HttpOnly cookies and the old refresh token stops working', async () => {
  const first = await login();
  const res = await api.request('/auth/refresh', {
    cookies: first.cookies,
    method: 'POST',
  });
  const secondCookies = api.cookieHeader(res);
  assert.equal(res.status, 200);
  assert.notEqual(
    api.cookieValue(res, 'dpercp_refresh'),
    api.cookieValue(first.response, 'dpercp_refresh')
  );
  assert.equal((await api.request('/auth/me', { cookies: secondCookies })).status, 200);
  const replay = await api.request('/auth/refresh', {
    cookies: first.cookies,
    method: 'POST',
  });
  assert.equal(replay.status, 401);
});

test('logout revokes the refresh token', async () => {
  const { cookies } = await login();
  const logout = await api.request('/auth/logout', { cookies, method: 'POST' });
  assert.equal(logout.status, 204);
  assert.ok(logout.headers.getSetCookie().every((cookie) =>
    cookie.includes('Expires=Thu, 01 Jan 1970')
  ));
  assert.equal((await api.request('/auth/refresh', {
    cookies,
    method: 'POST',
  })).status, 401);
});

test('a missing refresh cookie is a 401', async () => {
  const res = await api.request('/auth/refresh', { method: 'POST' });
  assert.equal(res.status, 401);
  assert.equal(res.headers.getSetCookie().length, 2);
});
