
import * as teamsRepository from '../repositories/teams.repository.js';
import { prisma } from '../db/prisma.js';
import { HttpError } from '../utils/httpError.js';

export async function createTeam(data) {
  const area = await prisma.area.findFirst({
    where: {
      id: data.areaId,
      isActive: true,
    },
  });

  if (!area) {
    throw new HttpError(400, 'Selected operational area is invalid or inactive');
  }

  const volunteers = await prisma.volunteer.findMany({
    where: {
      id: { in: data.memberIds },
      user: {
        isActive: true,
      },
    },
    select: {
      id: true,
      availability: true,
    },
  });

  if (volunteers.length !== data.memberIds.length) {
    throw new HttpError(
      400,
      'One or more selected volunteers are invalid or inactive'
    );
  }

  const leader = volunteers.find(
    (volunteer) => volunteer.id === data.leaderId
  );

  if (!leader) {
    throw new HttpError(
      400,
      'The team leader must be an active member of the team'
    );
  }

  return teamsRepository.create(data);
}

export async function getAllTeams() {
  return teamsRepository.findAll();
}

export async function getTeamById(id) {
  const team = await teamsRepository.findById(id);

  if (!team) {
    throw new HttpError(404, 'Team not found');
  }

  return team;
}

export async function updateTeam(id, data) {
  const existingTeam = await teamsRepository.findById(id);

  if (!existingTeam) {
    throw new HttpError(404, 'Team not found');
  }

  if (data.areaId !== undefined) {
    const area = await prisma.area.findFirst({
      where: {
        id: data.areaId,
        isActive: true,
      },
    });

    if (!area) {
      throw new HttpError(
        400,
        'Selected operational area is invalid or inactive'
      );
    }
  }

  if (data.leaderId !== undefined) {
    const leader = await prisma.volunteer.findFirst({
      where: {
        id: data.leaderId,
        user: {
          isActive: true,
        },
      },
    });

    if (!leader) {
      throw new HttpError(400, 'Selected team leader is invalid or inactive');
    }

    const isMember = existingTeam.members.some(
      (member) => member.volunteerId === data.leaderId
    );

    if (!isMember) {
      throw new HttpError(
        400,
        'The team leader must be an existing member of the team'
      );
    }
  }

  return teamsRepository.update(id, data);
}

export async function updateTeamMembers(id, memberIds) {
  const existingTeam = await teamsRepository.findById(id);

  if (!existingTeam) {
    throw new HttpError(404, 'Team not found');
  }

  if (!memberIds.includes(existingTeam.leaderId)) {
    throw new HttpError(
      400,
      'The team leader must remain a member of the team'
    );
  }

  const volunteers = await prisma.volunteer.findMany({
    where: {
      id: {
        in: memberIds,
      },
      user: {
        isActive: true,
      },
    },
    select: {
      id: true,
    },
  });

  if (volunteers.length !== memberIds.length) {
    throw new HttpError(
      400,
      'One or more selected volunteers are invalid or inactive'
    );
  }

  return teamsRepository.updateMembers(id, memberIds);
}