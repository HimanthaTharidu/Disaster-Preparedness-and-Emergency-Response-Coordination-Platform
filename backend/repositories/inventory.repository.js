import { prisma } from '../db/prisma.js';

export const list = ({ resourceId, depotId } = {}) =>
  prisma.inventory.findMany({
    where: {
      ...(resourceId ? { resourceId } : {}),
      ...(depotId ? { depotId } : {}),
    },
    include: {
      resource: true,
      depot: true,
    },
    orderBy: {
      updatedAt: 'desc',
    },
  });

export const findById = (id) =>
  prisma.inventory.findUnique({
    where: { id },
    include: {
      resource: true,
      depot: true,
    },
  });

export const create = (data) =>
  prisma.inventory.create({
    data,
    include: {
      resource: true,
      depot: true,
    },
  });

export const update = (id, data) =>
  prisma.inventory.update({
    where: { id },
    data,
    include: {
      resource: true,
      depot: true,
    },
  });
