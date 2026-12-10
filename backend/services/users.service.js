
import * as usersRepository from '../repositories/users.repository.js';
import { hashPassword } from '../utils/password.js';
import { HttpError } from '../utils/httpError.js';
import { prisma } from '../db/prisma.js';

const VALID_ROLES = ['admin', 'operator', 'field'];

export async function getAllUsers(filters = {}) {
  const { role, isActive } = filters;

  if (role && !VALID_ROLES.includes(role)) {
    throw new HttpError(400, 'Invalid user role');
  }

  return usersRepository.listForManagement({
    role,
    isActive
  });
}

export async function getUserById(id) {
  const user = await usersRepository.findManagementDetails(id);

  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  return user;
}

export async function createUser(data) {
  const {
    name,
    email,
    phoneNumber,
    password,
    role,
    areaId,
    skillIds = []
  } = data;

  if (!VALID_ROLES.includes(role)) {
    throw new HttpError(400, 'Invalid user role');
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (await usersRepository.findByEmail(normalizedEmail)) {
    throw new HttpError(409, 'An account with this email already exists');
  }

  if (role === 'field') {
    if (!areaId || skillIds.length === 0) {
      throw new HttpError(
        400,
        'Field users must have an operational area and at least one skill'
      );
    }

    const area = await prisma.area.findFirst({
      where: {
        id: areaId,
        isActive: true
      }
    });

    if (!area) {
      throw new HttpError(
        400,
        'Selected operational area is invalid or inactive'
      );
    }

    const activeSkills = await prisma.skill.findMany({
      where: {
        id: { in: skillIds },
        isActive: true
      },
      select: {
        id: true
      }
    });

    if (activeSkills.length !== skillIds.length) {
      throw new HttpError(
        400,
        'One or more selected skills are invalid or inactive'
      );
    }
  }

  const userData = {
    name: name.trim(),
    email: normalizedEmail,
    phoneNumber: phoneNumber?.trim() || null,
    passwordHash: await hashPassword(password),
    role
  };

  try {
    if (role === 'field') {
      await usersRepository.createVolunteerAccount(
        userData,
        areaId,
        skillIds
      );
    } else {
      await usersRepository.create(userData);
    }
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new HttpError(409, 'An account with this email already exists');
    }

    throw error;
  }

  const createdUser = await usersRepository.findByEmail(normalizedEmail);

  return getUserById(createdUser.id);
}

export async function updateUserStatus(id, isActive, currentUserId) {
  const user = await usersRepository.findById(id);

  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  if (id === currentUserId) {
    throw new HttpError(
      400,
      'You cannot deactivate or change the status of your own account'
    );
  }

  if (user.isActive === isActive) {
    throw new HttpError(
      400,
      isActive
        ? 'User account is already active'
        : 'User account is already deactivated'
    );
  }

  await usersRepository.updateAccountStatus(id, isActive);

  return getUserById(id);
}


export async function updateUserRole(id, role, currentUserId) {
  if (!VALID_ROLES.includes(role)) {
    throw new HttpError(400, 'Invalid user role');
  }

  if (id === currentUserId) {
    throw new HttpError(400, 'You cannot change your own role');
  }

  const user = await usersRepository.findById(id);

  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  if (user.role === role) {
    throw new HttpError(400, 'User already has this role');
  }

  // Field users require a volunteer profile.
  // Preserve existing volunteer and team relationships.
  if (user.role === 'field' || role === 'field') {
    throw new HttpError(
      400,
      'Changing to or from the field role requires a separate volunteer profile management process'
    );
  }

  if (user.role === 'admin') {
    const activeAdmins = await usersRepository.countActiveAdmins();

    if (activeAdmins <= 1) {
      throw new HttpError(
        400,
        'Cannot change the role of the last active administrator'
      );
    }
  }

  await usersRepository.updateUserRole(id, role);

  return getUserById(id);
}

  if (user.role === 'admin' && user.isActive && !isActive) {
    const activeAdmins = await usersRepository.countActiveAdmins();

    if (activeAdmins <= 1) {
      throw new HttpError(
        400,
        'Cannot deactivate the last active administrator'
      );
    }
  }