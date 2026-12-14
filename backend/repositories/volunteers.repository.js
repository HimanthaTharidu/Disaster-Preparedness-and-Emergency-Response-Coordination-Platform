
import { prisma } from '../db/prisma.js';

export const findByUserId = (userId) =>
  prisma.volunteer.findUnique({
    where: { userId },
    include: {
      user: true,
      area: true,
      skills: {
        include: {
          skill: true,
        },
      },
    },
  });


export const updateAvailability = (userId, availability) =>
  prisma.volunteer.update({
    where: { userId },
    data: { availability },
    select: {
      id: true,
      availability: true,
      updatedAt: true,
    },
  });


export const updateArea = (userId, areaId) =>
  prisma.volunteer.update({
    where: { userId },
    data: { areaId },
    include: {
      area: true,
    },
  });


export const updateSkills = (userId, skillIds) =>
  prisma.$transaction(async (tx) => {
    const volunteer = await tx.volunteer.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!volunteer) {
      return null;
    }

    await tx.volunteerSkill.deleteMany({
      where: { volunteerId: volunteer.id },
    });

    await tx.volunteerSkill.createMany({
      data: skillIds.map((skillId) => ({
        volunteerId: volunteer.id,
        skillId,
      })),
    });

    return tx.volunteer.findUnique({
      where: { userId },
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
      },
    });
  });



export const updateProfile = (userId, data) =>
  prisma.user.update({
    where: { id: userId },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      phoneNumber: true,
    },
  });
export const deactivateAccount = (userId) =>
  prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: {
        isActive: false,
        deactivatedAt: new Date(),
      },
      select: {
        id: true,
        isActive: true,
        deactivatedAt: true,
      },
    });

    await tx.refreshToken.deleteMany({
      where: { userId },
    });

    return user;
  });

  export const findAllActive = () =>
  prisma.volunteer.findMany({
    where: {
      user: { isActive: true },
    },
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
      area: {
        select: { id: true, name: true },
      },
      skills: {
        include: { skill: true },
      },
    },
  });