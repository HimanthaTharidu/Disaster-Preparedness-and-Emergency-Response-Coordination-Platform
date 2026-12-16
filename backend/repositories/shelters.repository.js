import { prisma } from '../db/prisma.js';

export const list = ({ status } = {}) =>
  prisma.shelter.findMany({
    where: {
      ...(status ? { status } : {}),
    },
    orderBy: { name: 'asc' },
  });

export const findById = (id) =>
  prisma.shelter.findUnique({
    where: { id },
  });

export const create = (data) =>
  prisma.shelter.create({
    data,
  });

export const update = (id, data) =>
  prisma.shelter.update({
    where: { id },
    data,
  });
