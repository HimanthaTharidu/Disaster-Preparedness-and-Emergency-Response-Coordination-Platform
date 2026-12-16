import { prisma } from '../db/prisma.js';

export const list = ({ status, hazard, publicOnly = false } = {}) =>
  prisma.notice.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(hazard ? { hazard: { equals: hazard, mode: 'insensitive' } } : {}),
      ...(publicOnly ? { status: 'approved' } : {}),
    },
    orderBy: { updatedAt: 'desc' },
  });

export const findById = (id) => prisma.notice.findUnique({ where: { id } });

export const create = (data) => prisma.notice.create({ data });

export const update = (id, data) =>
  prisma.notice.update({ where: { id }, data });
