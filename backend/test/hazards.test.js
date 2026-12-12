
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

let api;
let admin;
let operator;
let field;

const suffix = Date.now();

const login = async (email) => {
  const response = await api.request('/auth/login', {
    body: { email, password: 'ChangeMe123!' },
  });

  assert.equal(response.status, 200);
  return api.cookieHeader(response);
};

const createHazard = (cookies, name, slug) =>
  api.request('/hazards', {
    cookies,
    body: {
      name,
      slug,
      description: 'Created for integration testing',
    },
  });

before(async () => {
  api = await startServer();

  admin = await login('admin@dpercp.test');
  operator = await login('operator@dpercp.test');
  field = await login('field@dpercp.test');
});

after(() => api.close());

test('all authenticated users can list hazard types', async () => {
  for (const cookies of [admin, operator, field]) {
    const response = await api.request('/hazards', { cookies });

    assert.equal(response.status, 200);

    const { items } = await response.json();

    assert.ok(items.length >= 8);
    assert.ok(items.every((item) => item.id && item.slug));
  }
});

test('hazards can be searched and filtered', async () => {
  const response = await api.request('/hazards?search=flood&isActive=true', {
    cookies: operator,
  });

  assert.equal(response.status, 200);

  const { items } = await response.json();

  assert.ok(items.length > 0);
  assert.ok(items.every((item) => item.isActive));
});

test('anonymous users cannot access hazards', async () => {
  assert.equal((await api.request('/hazards')).status, 401);
});

test('admin and operator can create hazards', async () => {
  for (const [cookies, role] of [
    [admin, 'admin'],
    [operator, 'operator'],
  ]) {
    const response = await createHazard(
      cookies,
      `Test Hazard ${role} ${suffix}`,
      `test-hazard-${role}-${suffix}`
    );

    assert.equal(response.status, 201);

    const { item } = await response.json();

    assert.equal(item.isActive, true);

    await api.request(`/hazards/${item.id}`, {
      cookies: admin,
      method: 'DELETE',
    });
  }
});

test('duplicate hazard names and slugs are rejected', async () => {
  const name = `Duplicate Hazard ${suffix}`;
  const slug = `duplicate-hazard-${suffix}`;

  const first = await createHazard(admin, name, slug);
  assert.equal(first.status, 201);

  const { item } = await first.json();

  try {
    const duplicateName = await createHazard(
      admin,
      name,
      `different-slug-${suffix}`
    );

    assert.equal(duplicateName.status, 409);

    const duplicateSlug = await createHazard(
      admin,
      `Different Hazard ${suffix}`,
      slug
    );

    assert.equal(duplicateSlug.status, 409);
  } finally {
    await api.request(`/hazards/${item.id}`, {
      cookies: admin,
      method: 'DELETE',
    });
  }
});

test('hazard details can be viewed and updated', async () => {
  const response = await createHazard(
    admin,
    `Update Hazard ${suffix}`,
    `update-hazard-${suffix}`
  );

  const { item } = await response.json();

  try {
    assert.equal(
      (await api.request(`/hazards/${item.id}`, { cookies: admin })).status,
      200
    );

    const updated = await api.request(`/hazards/${item.id}`, {
      cookies: admin,
      method: 'PATCH',
      body: { description: 'Updated description' },
    });

    assert.equal(updated.status, 200);
    assert.equal((await updated.json()).item.description, 'Updated description');
  } finally {
    await api.request(`/hazards/${item.id}`, {
      cookies: admin,
      method: 'DELETE',
    });
  }
});

test('hazard types can be activated and deactivated', async () => {
  const response = await createHazard(
    admin,
    `Status Hazard ${suffix}`,
    `status-hazard-${suffix}`
  );

  const { item } = await response.json();

  try {
    const deactivated = await api.request(`/hazards/${item.id}/status`, {
      cookies: operator,
      method: 'PATCH',
      body: { isActive: false },
    });

    assert.equal(deactivated.status, 200);
    assert.equal((await deactivated.json()).item.isActive, false);

    const activated = await api.request(`/hazards/${item.id}/status`, {
      cookies: operator,
      method: 'PATCH',
      body: { isActive: true },
    });

    assert.equal(activated.status, 200);
    assert.equal((await activated.json()).item.isActive, true);
  } finally {
    await api.request(`/hazards/${item.id}`, {
      cookies: admin,
      method: 'DELETE',
    });
  }
});

test('field users cannot create, update or delete hazards', async () => {
  const created = await createHazard(
    admin,
    `Permission Hazard ${suffix}`,
    `permission-hazard-${suffix}`
  );

  const { item } = await created.json();

  try {
    assert.equal(
      (await createHazard(field, 'Unauthorized Hazard', `unauthorized-${suffix}`)).status,
      403
    );

    assert.equal(
      (await api.request(`/hazards/${item.id}`, {
        cookies: field,
        method: 'PATCH',
        body: { name: 'Changed Hazard' },
      })).status,
      403
    );

    assert.equal(
      (await api.request(`/hazards/${item.id}`, {
        cookies: field,
        method: 'DELETE',
      })).status,
      403
    );
  } finally {
    await api.request(`/hazards/${item.id}`, {
      cookies: admin,
      method: 'DELETE',
    });
  }
});

test('only admins can delete hazards', async () => {
  const response = await createHazard(
    admin,
    `Delete Hazard ${suffix}`,
    `delete-hazard-${suffix}`
  );

  const { item } = await response.json();

  assert.equal(
    (await api.request(`/hazards/${item.id}`, {
      cookies: operator,
      method: 'DELETE',
    })).status,
    403
  );

  assert.equal(
    (await api.request(`/hazards/${item.id}`, {
      cookies: admin,
      method: 'DELETE',
    })).status,
    200
  );
});

test('hazards referenced by incidents cannot be deleted', async () => {
  const hazardResponse = await createHazard(
    admin,
    `Referenced Hazard ${suffix}`,
    `referenced-hazard-${suffix}`
  );

  const { item } = await hazardResponse.json();
  let incidentId;

  try {
    const incidentResponse = await api.request('/incidents', {
      cookies: admin,
      body: {
        title: 'Hazard reference test',
        hazard: item.name,
        priority: 'low',
        place: 'Test place',
        lat: 6.9,
        lng: 79.9,
        description: 'Testing hazard reference protection',
        peopleAtRisk: 0,
      },
    });

    assert.equal(incidentResponse.status, 201);

    incidentId = (await incidentResponse.json()).incident.id;

    const deletion = await api.request(`/hazards/${item.id}`, {
      cookies: admin,
      method: 'DELETE',
    });

    assert.equal(deletion.status, 409);
  } finally {
    if (incidentId) {
      await api.request(`/incidents/${incidentId}`, {
        cookies: admin,
        method: 'DELETE',
      });
    }

    await api.request(`/hazards/${item.id}`, {
      cookies: admin,
      method: 'DELETE',
    });
  }
});

test('invalid and missing hazard IDs return 404', async () => {
  assert.equal(
    (await api.request('/hazards/invalid-id', { cookies: admin })).status,
    404
  );

  assert.equal(
    (await api.request('/hazards/00000000-0000-4000-8000-000000000000', {
      cookies: admin,
    })).status,
    404
  );
});

test('invalid request data returns 400', async () => {
  const response = await api.request('/hazards', {
    cookies: admin,
    body: {
      name: '',
      slug: 'Invalid Slug',
    },
  });

  assert.equal(response.status, 400);
});
