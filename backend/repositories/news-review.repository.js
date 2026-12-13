import { prisma } from '../db/prisma.js';

export const list = ({ source, hazard, status } = {}) =>
  prisma.newsReview.findMany({
    where: {
      ...(source ? { source: { contains: source, mode: 'insensitive' } } : {}),
      ...(hazard ? { hazard: { equals: hazard, mode: 'insensitive' } } : {}),
      ...(status ? { status } : {}),
    },
    include: { draftNotice: { select: { id: true, status: true } } },
    orderBy: { collectedAt: 'desc' },
  });

export const findById = (id) =>
  prisma.newsReview.findUnique({
    where: { id },
    include: { draftNotice: { select: { id: true, status: true } } },
  });

export const create = (data) => prisma.newsReview.create({ data });

export const review = (id, status, reviewedById) =>
  prisma.newsReview.update({
    where: { id },
    data: { status, reviewedById, reviewedAt: new Date() },
    include: { draftNotice: { select: { id: true, status: true } } },
  });
