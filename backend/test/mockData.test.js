
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { findByEmail } from '../repositories/users.repository.js';
import { verifyPassword } from '../utils/password.js';
import * as incidents from '../repositories/incidents.repository.js';
import * as shelters from '../repositories/shelters.repository.js';

test('seed users get a password hash and no plain password', async () => {
  const user = await findByEmail('operator@dpercp.test');

  assert.ok(user, 'Operator seed user should exist');
  assert.equal(user.password, undefined);
  assert.ok(user.passwordHash, 'User should have a password hash');

  assert.equal(
    await verifyPassword(user.passwordHash, 'ChangeMe123!'),
    true
  );
});

test('incidents and shelters are loaded and consistent', async () => {
  const incidentList = await incidents.list();
  const shelterList = await shelters.list();

  assert.ok(incidentList.length >= 5);

  const firstIncident = await incidents.findById(incidentList[0].id);
  assert.ok(firstIncident);

  for (const shelter of shelterList) {
    assert.ok(
      shelter.occupancy <= shelter.capacity,
      shelter.name
    );
  }
});
