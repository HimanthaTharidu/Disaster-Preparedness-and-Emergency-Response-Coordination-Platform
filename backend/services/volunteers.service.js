
import * as volunteersRepository from '../repositories/volunteers.repository.js';
import { HttpError } from '../utils/httpError.js';
import { prisma } from '../db/prisma.js';

export async function getMyProfile(userId) {
  const volunteer = await volunteersRepository.findByUserId(userId);

  if (!volunteer) {
    throw new HttpError(404, 'Volunteer profile not found');
  }

  return {
    id: volunteer.id,
    user: {
      id: volunteer.user.id,
      name: volunteer.user.name,
      email: volunteer.user.email,
      phoneNumber: volunteer.user.phoneNumber,
    },
    area: volunteer.area,
    availability: volunteer.availability,
    skills: volunteer.skills.map((item) => item.skill),
    createdAt: volunteer.createdAt,
    updatedAt: volunteer.updatedAt,
  };
}


export async function updateMyAvailability(userId, availability) {
  const volunteer = await volunteersRepository.findByUserId(userId);

  if (!volunteer) {
    throw new HttpError(404, 'Volunteer profile not found');
  }

  return volunteersRepository.updateAvailability(userId, availability);
}


export async function updateMyArea(userId, areaId) {
  const volunteer = await volunteersRepository.findByUserId(userId);

  if (!volunteer) {
    throw new HttpError(404, 'Volunteer profile not found');
  }

  const area = await prisma.area.findFirst({
    where: {
      id: areaId,
      isActive: true,
    },
  });

  if (!area) {
    throw new HttpError(400, 'Selected operational area is invalid or inactive');
  }

  return volunteersRepository.updateArea(userId, areaId);
}


export async function updateMySkills(userId, skillIds) {
  const volunteer = await volunteersRepository.findByUserId(userId);

  if (!volunteer) {
    throw new HttpError(404, 'Volunteer profile not found');
  }

  const activeSkills = await prisma.skill.findMany({
    where: {
      id: { in: skillIds },
      isActive: true,
    },
    select: {
      id: true,
    },
  });

  if (activeSkills.length !== skillIds.length) {
    throw new HttpError(
      400,
      'One or more selected skills are invalid or inactive'
    );
  }

  const updatedVolunteer = await volunteersRepository.updateSkills(
    userId,
    skillIds
  );

  return updatedVolunteer.skills.map((item) => item.skill);
}


export async function updateMyProfile(userId, data) {
  const volunteer = await volunteersRepository.findByUserId(userId);

  if (!volunteer) {
    throw new HttpError(404, 'Volunteer profile not found');
  }

  return volunteersRepository.updateProfile(userId, data);
}

export async function deactivateMyAccount(userId) {
  const volunteer = await volunteersRepository.findByUserId(userId);

  if (!volunteer) {
    throw new HttpError(404, 'Volunteer profile not found');
  }

  if (!volunteer.user.isActive) {
    throw new HttpError(400, 'Your account is already deactivated');
  }

  return volunteersRepository.deactivateAccount(userId);
}

export async function getAllVolunteers() {
  return volunteersRepository.findAllActive();
}