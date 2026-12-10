import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

let api, operator, field;
const login = async (email) => {
  const response = await api.request('/auth/login', {
    body: { email, password: 'ChangeMe123!' },
  });
  return api.cookieHeader(response);
};

before(async () => {
  api = await startServer();
  operator = await login('operator@dpercp.test');
  field = await login('field@dpercp.test');
});
after(() => api.close());

test('operators list incidents, newest first', async () => {
  const body = await (await api.request('/incidents', { cookies: operator })).json();
  assert.ok(body.incidents.length >= 5);
  const times = body.incidents.map((i) => i.reportedAt);
  assert.deepEqual(times, [...times].sort().reverse());
});

test('incidents filter by priority and reject unknown values', async () => {
  const body = await (await api.request('/incidents?priority=critical', { cookies: operator })).json();
  assert.ok(body.incidents.length > 0);
  assert.ok(body.incidents.every((i) => i.priority === 'critical'));
  assert.equal((await api.request('/incidents?priority=urgent', { cookies: operator })).status, 400);
});

test('a new incident shows up under the reported filter', async () => {
  const admin = await login('admin@dpercp.test');
  const created = await api.request('/incidents', {
    cookies: admin,
    body: {
      title: 'Test incident', hazard: 'Flood', priority: 'low', place: 'Test place',
      lat: 6.9, lng: 79.9, description: 'Created by a test', peopleAtRisk: 0,
    },
  });
  const { incident } = await created.json();
  const { incidents } = await (await api.request('/incidents?status=reported', { cookies: admin })).json();
  await api.request(`/incidents/${incident.id}`, { cookies: admin, method: 'DELETE' });
  assert.equal(incident.status, 'reported');
  assert.ok(incidents.some((i) => i.id === incident.id));
  assert.equal((await api.request('/incidents?status=new', { cookies: admin })).status, 400);
});

test('an incident can be opened by id and a missing one is a 404', async () => {
  const { incidents } = await (await api.request('/incidents', { cookies: operator })).json();
  assert.equal((await api.request(`/incidents/${incidents[0].id}`, { cookies: operator })).status, 200);
  assert.equal((await api.request('/incidents/does-not-exist', { cookies: operator })).status, 404);
});

test('field teams cannot open the incident queue, anonymous users get a 401', async () => {
  assert.equal((await api.request('/incidents', { cookies: field })).status, 403);
  assert.equal((await api.request('/incidents')).status, 401);
});

test('any signed-in user can list shelters', async () => {
  const res = await api.request('/shelters', { cookies: field });
  assert.equal(res.status, 200);
  assert.ok((await res.json()).shelters.length > 0);
});
