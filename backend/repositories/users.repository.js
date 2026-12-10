import { prisma } from '../db/prisma.js';

export const findByEmail = (email) =>
  prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });

export const findById = (id) =>
  prisma.user.findUnique({
    where: { id },
  });

export const create = (data) =>
  prisma.user.create({ data });


export const createVolunteerAccount = (userData, areaId, skillIds) =>
  prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: userData,
    });

    const volunteer = await tx.volunteer.create({
      data: {
        userId: user.id,
        areaId,
        skills: {
          create: skillIds.map((skillId) => ({
            skillId,
          })),
        },
      },
      include: {
        area: true,
        skills: {
          include: {
            skill: true,
          },
        },
      },
    });

    return { user, volunteer };
  });


const managementUserSelect = {
  id: true,
  name: true,
  email: true,
  phoneNumber: true,
  role: true,
  isActive: true,
  deactivatedAt: true,
  createdAt: true,
  volunteer: {
    select: {
      id: true,
      availability: true,
      area: {
        select: {
          id: true,
          name: true,
        },
      },
      skills: {
        select: {
          skill: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  },
};

export const listForManagement = ({ role, isActive } = {}) =>
  prisma.user.findMany({
    where: {
      ...(role ? { role } : {}),
      ...(typeof isActive === 'boolean' ? { isActive } : {}),
    },
    select: managementUserSelect,
    orderBy: {
      createdAt: 'desc',
    },
  });

export const findManagementDetails = (id) =>
  prisma.user.findUnique({
    where: { id },
    select: managementUserSelect,
  });


export const updateAccountStatus = (id, isActive) =>
  prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id },
      data: {
        isActive,
        deactivatedAt: isActive ? null : new Date()
      }
    });

    if (!isActive) {
      await tx.refreshToken.deleteMany({
        where: { userId: id }
      });
    }

    return user;
  });


export const countActiveAdmins = () =>
  prisma.user.count({
    where: {
      role: 'admin',
      isActive: true
    }
  });

export const updateUserRole = (id, role) =>
  prisma.user.update({
    where: { id },
    data: { role }
  });
