import { prisma } from '../db/prisma.js';

export function create(data) {
  return prisma.task.create({
    data,
    include: {
      area: true,
      teams: {
        include: {
          team: true,
        },
      },
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

export function findAll(filters = {}) {
  return prisma.task.findMany({
    where: filters,
    include: {
      area: true,
      teams: {
        include: {
          team: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export function findById(id) {
  return prisma.task.findUnique({
    where: { id },
    include: {
      area: true,
      teams: {
        include: {
          team: true,
        },
      },
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

export function update(id, data) {
  return prisma.task.update({
    where: { id },
    data,
    include: {
      area: true,
      teams: {
        include: {
          team: true,
        },
      },
    },
  });
}

export function updateTeams(taskId, teamIds) {
  return prisma.task.update({
    where: { id: taskId },
    data: {
      teams: {
        deleteMany: {},
        create: teamIds.map((teamId) => ({
          teamId,
        })),
      },
    },
    include: {
      teams: {
        include: {
          team: true,
        },
      },
    },
  });
}