import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';
import { prisma } from '../db/prisma.js';

let api, cookies, resource, depotA, depotB;

const move = async (body) => {
  const response = await api.request('/stock-movements', {
    cookies,
    body: { resourceId: resource.id, ...body },
  });
  return response.status;
};

const stock = async (depot) => {
  const row = await prisma.inventory.findFirst({
    where: { resourceId: resource.id, depotId: depot.id },
  });
  return row?.quantity;
};

const setStock = (depot, quantity) =>
  prisma.inventory.upsert({
    where: { resourceId_depotId: { resourceId: resource.id, depotId: depot.id } },
    create: { resourceId: resource.id, depotId: depot.id, quantity },
    update: { quantity },
  });

before(async () => {
  api = await startServer();
  cookies = api.cookieHeader(await api.request('/auth/login', {
    body: { email: 'operator@dpercp.test', password: 'ChangeMe123!' },
  }));
  const name = `Stock test ${Date.now()}`;
  resource = await prisma.resource.create({ data: { name, category: 'Water', unit: 'bottle' } });
  depotA = await prisma.depot.create({ data: { name: `${name} A`, location: 'Matara' } });
  depotB = await prisma.depot.create({ data: { name: `${name} B`, location: 'Galle' } });
});

after(async () => {
  await prisma.stockMovement.deleteMany({ where: { resourceId: resource.id } });
  await prisma.inventory.deleteMany({ where: { resourceId: resource.id } });
  await prisma.depot.deleteMany({ where: { id: { in: [depotA.id, depotB.id] } } });
  await prisma.resource.delete({ where: { id: resource.id } });
  api.close();
});

test('received stock is added, distributed stock is taken away', async () => {
  assert.equal(await move({ type: 'received', quantity: 50, toDepotId: depotA.id }), 201);
  assert.equal(await stock(depotA), 50);
  assert.equal(await move({ type: 'distributed', quantity: 20, fromDepotId: depotA.id }), 201);
  assert.equal(await stock(depotA), 30);
});

test('a transfer moves the same quantity between depots', async () => {
  await setStock(depotA, 30);
  await setStock(depotB, 5);
  assert.equal(
    await move({ type: 'transferred', quantity: 10, fromDepotId: depotA.id, toDepotId: depotB.id }),
    201
  );
  assert.deepEqual([await stock(depotA), await stock(depotB)], [20, 15]);
});

test('moving more than the depot has changes nothing', async () => {
  await setStock(depotA, 30);
  await setStock(depotB, 5);
  const before = await prisma.stockMovement.count({ where: { resourceId: resource.id } });

  assert.equal(
    await move({ type: 'transferred', quantity: 31, fromDepotId: depotA.id, toDepotId: depotB.id }),
    400
  );
  assert.deepEqual([await stock(depotA), await stock(depotB)], [30, 5]);
  assert.equal(await prisma.stockMovement.count({ where: { resourceId: resource.id } }), before);
});

test('two people taking the last items at once cannot both get them', async () => {
  await setStock(depotA, 10);
  const take = () => move({ type: 'distributed', quantity: 10, fromDepotId: depotA.id });
  assert.deepEqual((await Promise.all([take(), take()])).sort(), [201, 400]);
  assert.equal(await stock(depotA), 0);
});

test('a movement needs the right depots for its type', async () => {
  const from = { fromDepotId: depotA.id };
  const to = { toDepotId: depotA.id };
  const wrong = [
    { type: 'received', ...from },
    { type: 'distributed', ...to },
    { type: 'transferred', ...from },
    { type: 'transferred', ...from, ...to },
    { type: 'adjustment' },
    { type: 'adjustment', ...from, toDepotId: depotB.id },
  ];
  for (const body of wrong) assert.equal(await move({ quantity: 1, ...body }), 400, JSON.stringify(body));
  assert.equal(await move({ type: 'received', quantity: 0, ...to }), 400);
});
