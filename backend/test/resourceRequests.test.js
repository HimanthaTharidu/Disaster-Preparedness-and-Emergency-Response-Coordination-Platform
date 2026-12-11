import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';
import { prisma } from '../db/prisma.js';

let api, operator, field, resource, operatorRequest, fieldRequest;

const login = async (email) => {
  const response = await api.request('/auth/login', {
    body: { email, password: 'ChangeMe123!' },
  });
  return api.cookieHeader(response);
};

const createRequest = async (cookies) => {
  const response = await api.request('/resource-requests', {
    cookies,
    body: { destination: 'Test camp', items: [{ resourceId: resource.id, quantity: 5 }] },
  });
  return (await response.json()).request;
};

const listIds = async (cookies) => {
  const response = await api.request('/resource-requests', { cookies });
  return (await response.json()).requests.map((r) => r.id);
};

before(async () => {
  api = await startServer();
  operator = await login('operator@dpercp.test');
  field = await login('field@dpercp.test');
  resource = await prisma.resource.create({
    data: { name: `Test water ${Date.now()}`, category: 'Water', unit: 'bottle' },
  });
  operatorRequest = await createRequest(operator);
  fieldRequest = await createRequest(field);
});

after(async () => {
  await prisma.resourceRequest.deleteMany({
    where: { items: { some: { resourceId: resource.id } } },
  });
  await prisma.resource.delete({ where: { id: resource.id } });
  await api.close();
});

test('a field user lists only their own resource requests', async () => {
  const ids = await listIds(field);
  assert.ok(ids.includes(fieldRequest.id));
  assert.ok(!ids.includes(operatorRequest.id));
});

test('an operator lists resource requests from everyone', async () => {
  const ids = await listIds(operator);
  assert.ok(ids.includes(fieldRequest.id));
  assert.ok(ids.includes(operatorRequest.id));
});

test('a field user cannot open another user\'s request by id', async () => {
  const response = await api.request(`/resource-requests/${operatorRequest.id}`, { cookies: field });
  assert.equal(response.status, 403);
});
