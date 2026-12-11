import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';
import { prisma } from '../db/prisma.js';

let api, operator, admin, field;
const created = [];
const en = { title: 'Flood warning', body: 'Move to higher ground.' };
const si = { title: 'ගංවතුර අනතුරු ඇඟවීම', body: 'උස් බිමකට යන්න.' };
const ta = { title: 'வெள்ள எச்சரிக்கை', body: 'உயரமான இடத்திற்குச் செல்லுங்கள்.' };

const login = async (email) => {
  const response = await api.request('/auth/login', {
    body: { email, password: 'ChangeMe123!' },
  });
  return api.cookieHeader(response);
};

const send = async (path, cookies, options = {}) => {
  const response = await api.request(`/notices${path}`, { cookies, ...options });
  return { status: response.status, ...(await response.json()) };
};

const createNotice = async (translations) => {
  const result = await send('', operator, {
    body: { hazard: 'flood', severity: 'warning', areas: ['Matara'], translations },
  });
  if (result.notice) created.push(result.notice.id);
  return result;
};

before(async () => {
  api = await startServer();
  operator = await login('operator@dpercp.test');
  admin = await login('admin@dpercp.test');
  field = await login('field@dpercp.test');
});

after(async () => {
  await prisma.notice.deleteMany({ where: { id: { in: created } } });
  await api.close();
});

test('a draft can be saved in one language but not in none or an unknown one', async () => {
  assert.equal((await createNotice({ en })).status, 201);
  assert.equal((await createNotice({})).status, 400);
  assert.equal((await createNotice({ en, fr: en })).status, 400);
});

test('adding a language keeps the saved ones, and submitting needs all three', async () => {
  const { notice } = await createNotice({ en });

  const early = await send(`/${notice.id}/submit`, operator, { method: 'POST' });
  assert.equal(early.status, 400);
  assert.match(early.error, /si, ta/);

  const edited = await send(`/${notice.id}`, operator, {
    method: 'PATCH',
    body: { translations: { si, ta } },
  });
  assert.deepEqual(edited.notice.translations, { en, si, ta });

  const submitted = await send(`/${notice.id}/submit`, operator, { method: 'POST' });
  assert.equal(submitted.notice.status, 'pending');
});

test('only an admin approves, and field users see a notice only after that', async () => {
  const { notice } = await createNotice({ en, si, ta });
  await send(`/${notice.id}/submit`, operator, { method: 'POST' });
  const review = { body: { status: 'approved' } };

  assert.equal((await send(`/${notice.id}`, field)).status, 404);
  assert.equal((await send(`/${notice.id}/review`, operator, review)).status, 403);
  assert.equal((await send(`/${notice.id}/review`, admin, review)).status, 200);
  assert.equal((await send(`/${notice.id}`, field)).status, 200);
});

test('a malformed notice id is a 404', async () => {
  assert.equal((await send('/abc', operator)).status, 404);
});
