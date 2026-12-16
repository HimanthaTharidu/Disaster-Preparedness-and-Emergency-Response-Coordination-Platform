import { test, mock } from 'node:test';
import assert from 'node:assert/strict';

let saved;
mock.module(new URL('../../repositories/resource-requests.repository.js', import.meta.url).href, {
  namedExports: {
    findById: async () => saved,
    updateStatus: async (id, status) => ({ ...saved, status }),
    list: async () => [],
    create: async (data) => data,
  },
});
const service = await import('../../services/resource-requests.service.js');

const statuses = ['pending', 'approved', 'rejected', 'fulfilled', 'cancelled'];
const allowed = {
  pending: ['approved', 'rejected', 'cancelled'],
  approved: ['cancelled'],
};

for (const from of statuses) {
  test(`status ${from} can change to: ${allowed[from]?.join(', ') || 'nothing'}`, async () => {
    saved = { id: '1', status: from };
    for (const to of statuses) {
      const change = service.updateResourceRequestStatus('1', to);
      if (allowed[from]?.includes(to)) assert.equal((await change).status, to);
      else await assert.rejects(change, { status: 400 });
    }
  });
}

test('people cancel only their own requests, and only while pending', async () => {
  const me = { id: 'me' };

  saved = { id: '1', status: 'pending', requestedById: 'someone else' };
  await assert.rejects(service.cancelOwnResourceRequest('1', me), { status: 403 });

  saved = { id: '1', status: 'approved', requestedById: 'me' };
  await assert.rejects(service.cancelOwnResourceRequest('1', me), { status: 400 });

  saved = { id: '1', status: 'pending', requestedById: 'me' };
  assert.equal((await service.cancelOwnResourceRequest('1', me)).status, 'cancelled');
});

test('the same resource cannot be listed twice in one request', async () => {
  const items = [{ resourceId: 'a', quantity: 1 }, { resourceId: 'a', quantity: 2 }];
  await assert.rejects(service.createResourceRequest({ items }, 'me'), { status: 400 });
});
