import * as inventory from '../repositories/inventory.repository.js';
import { prisma } from '../db/prisma.js';
import { HttpError } from '../utils/httpError.js';

export async function listInventory(filters = {}) {
  return inventory.list(filters);
}

export async function getInventory(id) {
  const record = await inventory.findById(id);

  if (!record) {
    throw new HttpError(404, 'Inventory record not found');
  }

  return record;
}

export async function createInventory(data) {
  const resource = await prisma.resource.findUnique({
    where: { id: data.resourceId },
  });

  if (!resource) {
    throw new HttpError(404, 'Resource not found');
  }

  const depot = await prisma.depot.findUnique({
    where: { id: data.depotId },
  });

  if (!depot) {
    throw new HttpError(404, 'Depot not found');
  }

  const existingInventory = await prisma.inventory.findUnique({
    where: {
      resourceId_depotId: {
        resourceId: data.resourceId,
        depotId: data.depotId,
      },
    },
  });

  if (existingInventory) {
    throw new HttpError(
      409,
      'Inventory record already exists for this resource and depot'
    );
  }

  return inventory.create(data);
}

export async function updateInventory(id, data) {
  const existingRecord = await inventory.findById(id);

  if (!existingRecord) {
    throw new HttpError(404, 'Inventory record not found');
  }

  return inventory.update(id, data);
}
