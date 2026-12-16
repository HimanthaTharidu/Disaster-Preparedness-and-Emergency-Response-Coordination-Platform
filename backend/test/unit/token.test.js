import { test } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { signAccessToken, verifyAccessToken } from '../../utils/token.js';

const user = { id: 'user-1', role: 'field' };

test('a token carries the user id and role', () => {
  const payload = verifyAccessToken(signAccessToken(user));
  assert.equal(payload.sub, 'user-1');
  assert.equal(payload.role, 'field');
});

test('a token expires after 15 minutes', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const token = signAccessToken(user);

  t.mock.timers.tick(14 * 60 * 1000);
  assert.ok(verifyAccessToken(token));

  t.mock.timers.tick(2 * 60 * 1000);
  assert.throws(() => verifyAccessToken(token), { name: 'TokenExpiredError' });
});

test('a token with a changed role or another secret is refused', () => {
  const [header, , signature] = signAccessToken(user).split('.');
  const fake = Buffer.from(JSON.stringify({ sub: 'user-1', role: 'admin' })).toString('base64url');
  assert.throws(() => verifyAccessToken(`${header}.${fake}.${signature}`));
  assert.throws(() => verifyAccessToken(jwt.sign({ role: 'admin' }, 'another-secret')));
});
