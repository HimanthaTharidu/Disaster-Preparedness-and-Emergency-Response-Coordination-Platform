import { test, mock } from 'node:test';
import assert from 'node:assert/strict';

let saved = { id: '1', capacity: 100, occupancy: 60 };
mock.module(new URL('../../repositories/shelters.repository.js', import.meta.url).href, {
  namedExports: {
    findById: async () => saved,
    update: async (id, data) => ({ ...saved, ...data }),
    list: async () => [],
    create: async (data) => data,
  },
});
const { updateShelter } = await import('../../services/shelters.service.js');

test('a shelter cannot hold more people than its capacity', async () => {
  await assert.rejects(updateShelter('1', { occupancy: 101 }), { status: 400 });
  // Lowering the capacity is checked against the people already inside.
  await assert.rejects(updateShelter('1', { capacity: 59 }), { status: 400 });

  assert.equal((await updateShelter('1', { occupancy: 100 })).occupancy, 100);
  assert.equal((await updateShelter('1', { capacity: 60 })).capacity, 60);
});

test('a missing shelter is a 404', async () => {
  saved = null;
  await assert.rejects(updateShelter('1', { occupancy: 1 }), { status: 404 });
});
