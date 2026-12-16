import {
  findByEmail,
  findById,
  createVolunteerAccount,
} from '../repositories/users.repository.js';
import * as refreshTokens from '../repositories/refreshTokens.repository.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { signAccessToken } from '../utils/token.js';
import { HttpError } from '../utils/httpError.js';
import { prisma } from '../db/prisma.js';

export const toPublicUser = ({ id, name, email, role, phoneNumber }) => ({
  id,
  name,
  email,
  phoneNumber,
  role,
});

async function issueTokens(user) {
  return {
    accessToken: signAccessToken(user),
    refreshToken: await refreshTokens.create(user.id),
    user: toPublicUser(user),
  };
}

export async function login(email, password) {
  const user = await findByEmail(email);

  if (
    !user ||
    !(await verifyPassword(user.passwordHash, password))
  ) {
    throw new HttpError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new HttpError(403, 'Your account has been deactivated');
  }

  return issueTokens(user);
}


export async function register({
  name,
  email,
  phoneNumber,
  password,
  areaId,
  skillIds,
}) {
  const normalizedEmail = email.trim().toLowerCase();

  if (await findByEmail(normalizedEmail)) {
    throw new HttpError(409, 'An account with this email already exists');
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

  const activeSkills = await prisma.skill.findMany({
    where: {
      id: { in: skillIds },
      isActive: true,
    },
    select: { id: true },
  });

  if (activeSkills.length !== skillIds.length) {
    throw new HttpError(400, 'One or more selected skills are invalid or inactive');
  }

  try {
    const { user } = await createVolunteerAccount(
      {
        name: name.trim(),
        email: normalizedEmail,
        phoneNumber: phoneNumber?.trim() || null,
        passwordHash: await hashPassword(password),
        role: 'field',
      },
      areaId,
      skillIds
    );

    return issueTokens(user);
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new HttpError(409, 'An account with this email already exists');
    }

    throw error;
  }
}


export async function refresh(refreshToken) {
  if (typeof refreshToken !== 'string' || !refreshToken) {
    throw new HttpError(401, 'Your session has expired. Sign in again');
  }

  const userId = await refreshTokens.consume(refreshToken);
  const user = userId ? await findById(userId) : undefined;

  if (!user || !user.isActive) {
    throw new HttpError(
      401,
      'Your session has expired or your account is inactive. Sign in again'
    );
  }

  return issueTokens(user);
}

export async function logout(refreshToken) {
  if (typeof refreshToken !== 'string' || !refreshToken) return false;
  return refreshTokens.revoke(refreshToken);
}
