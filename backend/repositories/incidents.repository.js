
import { prisma } from '../db/prisma.js';

export const list = ({ status, priority } = {}) =>
  prisma.incident.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
    },
    orderBy: { reportedAt: 'desc' },
  });

export const findById = (id) =>
  prisma.incident.findUnique({
    where: { id },
  });

export const create = (data) =>
  prisma.incident.create({
    data: {
      ...data,
      reportedAt: new Date(),
    },
  });

export const update = (id, data) =>
  prisma.incident.update({
    where: { id },
    data,
  });

export const remove = (id) =>
  prisma.incident.delete({
    where: { id },
  });
