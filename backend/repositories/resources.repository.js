
import { prisma } from '../db/prisma.js';

export const list = () =>
  prisma.resource.findMany({
    orderBy: {
      name: 'asc',
    },
  });

export const findById = (id) =>
  prisma.resource.findUnique({
    where: {
      id,
    },
  });

export const findByName = (name) =>
  prisma.resource.findUnique({
    where: {
      name,
    },
  });

export const create = (data) =>
  prisma.resource.create({
    data,
  });

export const update = (id, data) =>
  prisma.resource.update({
    where: {
      id,
    },
    data,
  });

export const remove = (id) =>
  prisma.resource.delete({
    where: {
      id,
    },
  });
