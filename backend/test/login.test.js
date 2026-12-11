import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';
import { ACCESS_COOKIE, REFRESH_COOKIE } from '../utils/authCookies.js';
import { prisma } from '../db/prisma.js';

let api;
before(async () => { api = await startServer(); });
after(() => api.close());

test('login sets HttpOnly cookies and returns the user without tokens or secrets', async () => {
  const res = await api.request('/auth/login', { body: { email: 'operator@dpercp.test', password: 'ChangeMe123!' } });
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.user.role, 'operator');
  assert.equal(body.user.passwordHash, undefined);
  assert.equal(body.accessToken, undefined);
  assert.equal(body.refreshToken, undefined);
  const setCookies = res.headers.getSetCookie();
  assert.ok(setCookies.some((cookie) =>
    cookie.startsWith(`${ACCESS_COOKIE}=`) && cookie.includes('HttpOnly') && cookie.includes('Path=/')
  ));
  assert.ok(setCookies.some((cookie) =>
    cookie.startsWith(`${REFRESH_COOKIE}=`) &&
    cookie.includes('HttpOnly') &&
    cookie.includes('Path=/auth') &&
    cookie.includes('SameSite=Lax')
  ));
});

test('wrong password and unknown email get the same 401', async () => {
  const a = await api.request('/auth/login', { body: { email: 'operator@dpercp.test', password: 'nope' } });
  const b = await api.request('/auth/login', { body: { email: 'nobody@dpercp.test', password: 'nope' } });
  assert.equal(a.status, 401);
  assert.equal(b.status, 401);
  assert.deepEqual(await a.json(), await b.json());
});


test('registration starts a cookie-authenticated session without returning tokens', async () => {
  const email = `cookie-${Date.now()}@dpercp.test`;

  const area = await prisma.area.create({
    data: {
      name: `Registration Test Area ${Date.now()}`,
    },
  });

  const skill = await prisma.skill.create({
    data: {
      name: `Registration Test Skill ${Date.now()}`,
    },
  });

  try {
    const res = await api.request('/auth/register', {
      body: {
        name: 'Cookie Test User',
        email,
        password: 'ChangeMe123!',
        areaId: area.id,
        skillIds: [skill.id],
      },
    });

    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.user.role, 'field');
    assert.equal(body.accessToken, undefined);
    assert.equal(body.refreshToken, undefined);

    const cookies = api.cookieHeader(res);

    assert.ok(cookies.includes(`${ACCESS_COOKIE}=`));
    assert.ok(cookies.includes(`${REFRESH_COOKIE}=`));

    assert.equal(
      (await api.request('/auth/me', { cookies })).status,
      200
    );
  } finally {
    await prisma.user.deleteMany({ where: { email } });
    await prisma.skill.delete({ where: { id: skill.id } });
    await prisma.area.delete({ where: { id: area.id } });
  }
});

test('a malformed body gets a 400', async () => {
  const res = await api.request('/auth/login', { body: { email: 'not-an-email' } });
  assert.equal(res.status, 400);
});

test('auth writes reject requests from an untrusted origin', async () => {
  const res = await api.request('/auth/login', {
    body: { email: 'operator@dpercp.test', password: 'ChangeMe123!' },
    origin: 'https://attacker.example',
  });
  assert.equal(res.status, 403);
});

test('auth writes reject requests without an origin', async () => {
  const res = await api.request('/auth/logout', {
    method: 'POST',
    origin: null,
  });
  assert.equal(res.status, 403);
});
