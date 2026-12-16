import * as stockMovements from '../repositories/stock-movements.repository.js';
import { prisma } from '../db/prisma.js';
import { HttpError } from '../utils/httpError.js';

export async function listStockMovements() {
  return stockMovements.list();
}

export async function getStockMovement(id) {
  const movement = await stockMovements.findById(id);

  if (!movement) {
    throw new HttpError(404, 'Stock movement not found');
  }

  return movement;
}

export async function createStockMovement(data, userId) {
  const resource = await prisma.resource.findUnique({
    where: { id: data.resourceId },
  });

  if (!resource) {
    throw new HttpError(404, 'Resource not found');
  }

  const depotIds = [...new Set(
    [data.fromDepotId, data.toDepotId].filter(Boolean)
  )];

  const existingDepots = await prisma.depot.findMany({
    where: {
      id: { in: depotIds },
    },
    select: { id: true },
  });

  if (existingDepots.length !== depotIds.length) {
    throw new HttpError(404, 'One or more depots were not found');
  }

  return prisma.$transaction(async (tx) => {
    const increaseStock = async (depotId) => {
      await tx.inventory.upsert({
        where: {
          resourceId_depotId: {
            resourceId: data.resourceId,
            depotId,
          },
        },
        create: {
          resourceId: data.resourceId,
          depotId,
          quantity: data.quantity,
        },
        update: {
          quantity: {
            increment: data.quantity,
          },
        },
      });
    };

    const decreaseStock = async (depotId) => {
      const result = await tx.inventory.updateMany({
        where: {
          resourceId: data.resourceId,
          depotId,
          quantity: {
            gte: data.quantity,
          },
        },
        data: {
          quantity: {
            decrement: data.quantity,
          },
        },
      });

      if (result.count === 0) {
        const inventory = await tx.inventory.findUnique({
          where: {
            resourceId_depotId: {
              resourceId: data.resourceId,
              depotId,
            },
          },
        });

        if (!inventory) {
          throw new HttpError(404, 'Inventory record not found');
        }

        throw new HttpError(400, 'Insufficient stock in the source depot');
      }
    };

    if (data.type === 'received') {
      await increaseStock(data.toDepotId);
    }

    if (data.type === 'distributed') {
      await decreaseStock(data.fromDepotId);
    }

    if (data.type === 'transferred') {
      await decreaseStock(data.fromDepotId);
      await increaseStock(data.toDepotId);
    }

    if (data.type === 'adjustment') {
      if (data.toDepotId) {
        await increaseStock(data.toDepotId);
      } else {
        await decreaseStock(data.fromDepotId);
      }
    }

    return stockMovements.create(tx, {
      resourceId: data.resourceId,
      fromDepotId: data.fromDepotId || null,
      toDepotId: data.toDepotId || null,
      performedById: userId,
      type: data.type,
      quantity: data.quantity,
      notes: data.notes,
    });
  });
}
