
import { prisma } from '../db/prisma.js';

export const list = ({ search, isActive } = {}) =>
  prisma.hazardType.findMany({
    where: {
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { slug: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(isActive !== undefined
        ? { isActive: isActive === 'true' || isActive === true }
        : {}),
    },
    orderBy: { name: 'asc' },
  });

export const findById = (id) =>
  prisma.hazardType.findUnique({
    where: { id },
  });

export const findByName = (name) =>
  prisma.hazardType.findUnique({
    where: { name },
  });

export const findBySlug = (slug) =>
  prisma.hazardType.findUnique({
    where: { slug },
  });

export const create = (data) =>
  prisma.hazardType.create({
    data,
  });

export const update = (id, data) =>
  prisma.hazardType.update({
    where: { id },
    data,
  });

export const updateStatus = (id, isActive) =>
  prisma.hazardType.update({
    where: { id },
    data: { isActive },
  });

export const remove = (id) =>
  prisma.hazardType.delete({
    where: { id },
  });

  export const countReferences = async (name, slug) => {
  const conditions = [
    { hazard: { equals: name, mode: 'insensitive' } },
    { hazard: { equals: slug, mode: 'insensitive' } },
  ];

  const [incidents, notices] = await Promise.all([
    prisma.incident.count({
      where: { OR: conditions },
    }),
    prisma.notice.count({
      where: { OR: conditions },
    }),
  ]);

  return incidents + notices;
};