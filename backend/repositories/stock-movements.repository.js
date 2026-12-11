import { prisma } from '../db/prisma.js';

export const list = () =>
  prisma.stockMovement.findMany({
    include: {
      resource: true,
      fromDepot: true,
      toDepot: true,
      performedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: {
      movedAt: 'desc',
    },
  });

export const findById = (id) =>
  prisma.stockMovement.findUnique({
    where: {
      id,
    },
    include: {
      resource: true,
      fromDepot: true,
      toDepot: true,
      performedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });

export const create = (tx, data) =>
  tx.stockMovement.create({
    data,
    include: {
      resource: true,
      fromDepot: true,
      toDepot: true,
      performedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });
