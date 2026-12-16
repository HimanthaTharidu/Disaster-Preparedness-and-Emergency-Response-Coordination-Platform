import { prisma } from '../db/prisma.js';

export const list = (requestedById) =>
  prisma.resourceRequest.findMany({
    where: requestedById ? { requestedById } : {},
    include: {
      requestedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      items: {
        include: {
          resource: true,
        },
      },
    },
    orderBy: {
      requestedAt: 'desc',
    },
  });

export const findById = (id) =>
  prisma.resourceRequest.findUnique({
    where: { id },
    include: {
      requestedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      items: {
        include: {
          resource: true,
        },
      },
    },
  });

export const create = (data) =>
  prisma.resourceRequest.create({
    data: {
      requestedById: data.requestedById,
      destination: data.destination,
      notes: data.notes,
      items: {
        create: data.items.map((item) => ({
          resourceId: item.resourceId,
          quantity: item.quantity,
        })),
      },
    },
    include: {
      requestedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      items: {
        include: {
          resource: true,
        },
      },
    },
  });

export const updateStatus = (id, status) =>
  prisma.resourceRequest.update({
    where: { id },
    data: { status },
    include: {
      requestedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      items: {
        include: {
          resource: true,
        },
      },
    },
  });
