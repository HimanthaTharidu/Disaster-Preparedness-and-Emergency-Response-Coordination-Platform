import { prisma } from '../db/prisma.js';


export const list = () =>
  prisma.depot.findMany({
    orderBy: {
      name: 'asc',
    },
  });


export const findById = (id) =>
  prisma.depot.findUnique({
    where: {
      id,
    },
  });


export const findByNameAndLocation = (name, location) =>
  prisma.depot.findUnique({
    where: {
      name_location: {
        name,
        location,
      },
    },
  });

export const create = (data) =>
  prisma.depot.create({
    data,
  });


export const update = (id, data) =>
  prisma.depot.update({
    where: {
      id,
    },
    data,
  });

export const remove = (id) =>
  prisma.depot.delete({
    where: {
      id,
    },
  });
