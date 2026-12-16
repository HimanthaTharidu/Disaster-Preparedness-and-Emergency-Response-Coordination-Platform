import { test, mock, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// The repository is replaced, so these tests need no database.
let saved;
const update = mock.fn(async (id, data) => ({ ...saved, ...data }));
const list = mock.fn(async () => []);
mock.module(new URL('../../repositories/notices.repository.js', import.meta.url).href, {
  namedExports: { findById: async () => saved, create: async (data) => data, update, list },
});
const service = await import('../../services/notices.service.js');

const author = { id: 'author', role: 'operator' };
const otherOperator = { id: 'other', role: 'operator' };
const admin = { id: 'admin', role: 'admin' };
const field = { id: 'field', role: 'field' };
const text = { title: 'Flood', body: 'Move to higher ground.' };

beforeEach(() => {
  update.mock.resetCalls();
  list.mock.resetCalls();
  saved = {
    id: '1',
    status: 'draft',
    createdById: 'author',
    translations: { en: text, si: text, ta: text },
  };
});

test('only the author or an admin can edit or submit a notice', async () => {
  await assert.rejects(service.updateNotice('1', {}, otherOperator), { status: 403 });
  await assert.rejects(service.submitNotice('1', otherOperator), { status: 403 });
  assert.equal(update.mock.callCount(), 0);

  await service.updateNotice('1', {}, author);
  await service.submitNotice('1', admin);
  assert.equal(update.mock.callCount(), 2);
});

test('a pending or approved notice cannot be edited or submitted again', async () => {
  for (const status of ['pending', 'approved']) {
    saved.status = status;
    await assert.rejects(service.updateNotice('1', {}, admin), { status: 400 });
    await assert.rejects(service.submitNotice('1', admin), { status: 400 });
  }
});

test('editing a rejected notice turns it back into a draft', async () => {
  saved.status = 'rejected';
  const notice = await service.updateNotice('1', { hazard: 'flood' }, author);
  assert.equal(notice.status, 'draft');
  assert.equal(notice.submittedAt, null);
});

test('only a pending notice can be reviewed', async () => {
  for (const status of ['draft', 'approved', 'rejected']) {
    saved.status = status;
    await assert.rejects(service.reviewNotice('1', 'approved', 'admin'), { status: 400 });
  }
});

test('approving records the admin, rejecting does not', async () => {
  saved.status = 'pending';
  const approved = await service.reviewNotice('1', 'approved', 'admin');
  assert.equal(approved.approvedById, 'admin');
  assert.ok(approved.approvedAt instanceof Date);

  const rejected = await service.reviewNotice('1', 'rejected', 'admin');
  assert.equal(rejected.approvedById, null);
  assert.equal(rejected.approvedAt, null);
});

test('field users only ever list approved notices', async () => {
  assert.deepEqual(await service.listNotices({ status: 'draft' }, field), []);
  assert.equal(list.mock.callCount(), 0);

  await service.listNotices({}, field);
  assert.equal(list.mock.calls[0].arguments[0].publicOnly, true);
});

test('a missing notice is a 404', async () => {
  saved = null;
  await assert.rejects(service.getNotice('1', admin), { status: 404 });
  await assert.rejects(service.updateNotice('1', {}, admin), { status: 404 });
  await assert.rejects(service.submitNotice('1', admin), { status: 404 });
  await assert.rejects(service.reviewNotice('1', 'approved', 'admin'), { status: 404 });
});
