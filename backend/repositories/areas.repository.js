
import { prisma } from '../db/prisma.js';

export const findAllActive = () =>
  prisma.area.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });

export const findById = (id) =>
  prisma.area.findUnique({
    where: { id },
  });

export const create = (data) =>
  prisma.area.create({ data });

export const update = (id, data) =>
  prisma.area.update({
    where: { id },
    data,
  });
