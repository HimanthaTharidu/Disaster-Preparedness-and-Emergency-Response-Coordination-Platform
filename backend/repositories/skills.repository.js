
import { prisma } from '../db/prisma.js';

export const findAllActive = () =>
  prisma.skill.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });

export const findById = (id) =>
  prisma.skill.findUnique({
    where: { id },
  });

export const create = (data) =>
  prisma.skill.create({ data });

export const update = (id, data) =>
  prisma.skill.update({
    where: { id },
    data,
  });
