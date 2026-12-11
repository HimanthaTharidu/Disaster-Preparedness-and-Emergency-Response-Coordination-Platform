
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findByEmail } from '../repositories/users.repository.js';
import { verifyPassword } from '../utils/password.js';
import * as incidents from '../repositories/incidents.repository.js';
import * as shelters from '../repositories/shelters.repository.js';

test('seed users get a password hash and no plain password', async () => {
  const user = await findByEmail('operator@dpercp.test');

  assert.ok(user, 'Seed operator should exist');
  assert.equal(user.password, undefined);
  assert.ok(user.passwordHash);
  assert.equal(await verifyPassword(user.passwordHash, 'ChangeMe123!'), true);
});

test('incidents and shelters are loaded and consistent', async () => {
  const incidentRows = await incidents.list();

  assert.ok(incidentRows.length >= 5);
  assert.ok(await incidents.findById(incidentRows[0].id));

  const shelterRows = await shelters.list();

  assert.ok(shelterRows.length > 0);

  for (const shelter of shelterRows) {
    assert.ok(
      shelter.occupancy <= shelter.capacity,
      shelter.name
    );
  }
});
