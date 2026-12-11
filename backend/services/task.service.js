
import * as taskRepository from '../repositories/task.repository.js';
import { prisma } from '../db/prisma.js';
import { HttpError } from '../utils/httpError.js';

export async function createTask(data, userId) {
  const area = await prisma.area.findUnique({
    where: { id: data.areaId },
  });

  if (!area || !area.isActive) {
    throw new HttpError(400, 'Area does not exist or is inactive');
  }

  const teams = await prisma.team.findMany({
    where: {
      id: { in: data.teamIds },
      status: 'active',
      areaId: data.areaId,
    },
  });

  if (teams.length !== data.teamIds.length) {
    throw new HttpError(
      400,
      'All assigned teams must be active and belong to the selected area'
    );
  }

  const { teamIds, ...taskData } = data;

  return taskRepository.create({
    ...taskData,
    dueDate: taskData.dueDate ? new Date(taskData.dueDate) : undefined,
    createdById: userId,
    teams: {
      create: teamIds.map((teamId) => ({
        teamId,
      })),
    },
  });
}

export async function getAllTasks(filters = {}) {
  return taskRepository.findAll(filters);
}

export async function getTaskById(id) {
  const task = await taskRepository.findById(id);

  if (!task) {
    throw new HttpError(404, 'Task not found');
  }

  return task;
}

export async function updateTask(id, data) {
  const existingTask = await taskRepository.findById(id);

  if (!existingTask) {
    throw new HttpError(404, 'Task not found');
  }

  if (data.areaId) {
    const area = await prisma.area.findUnique({
      where: { id: data.areaId },
    });

    if (!area || !area.isActive) {
      throw new HttpError(400, 'Area does not exist or is inactive');
    }

    const assignedTeams = existingTask.teams.map(
      (assignment) => assignment.team
    );

    if (assignedTeams.some((team) => team.areaId !== data.areaId)) {
      throw new HttpError(
        400,
        'Task area cannot be changed while assigned teams belong to another area'
      );
    }
  }

  const updateData = {
    ...data,
    ...(data.dueDate !== undefined && {
      dueDate: data.dueDate === null ? null : new Date(data.dueDate),
    }),
  };

  return taskRepository.update(id, updateData);
}

export async function updateTaskTeams(taskId, teamIds) {
  const task = await taskRepository.findById(taskId);

  if (!task) {
    throw new HttpError(404, 'Task not found');
  }

  const teams = await prisma.team.findMany({
    where: {
      id: { in: teamIds },
      status: 'active',
      areaId: task.areaId,
    },
  });

  if (teams.length !== teamIds.length) {
    throw new HttpError(
      400,
      'All assigned teams must be active and belong to the task area'
    );
  }

  return taskRepository.updateTeams(taskId, teamIds);
}

export async function updateTaskStatus(taskId, status, user) {
  const task = await taskRepository.findById(taskId);

  if (!task) {
    throw new HttpError(404, 'Task not found');
  }

  // Administrators can update any task status.
  if (user.role !== 'admin') {
    const volunteer = await prisma.volunteer.findUnique({
      where: {
        userId: user.id,
      },
      select: {
        user: {
          select: {
            isActive: true,
          },
        },
        teamMemberships: {
          where: {
            team: {
              status: 'active',
              taskAssignments: {
                some: {
                  taskId,
                },
              },
            },
          },
          select: {
            teamId: true,
          },
          take: 1,
        },
      },
    });

    if (
      !volunteer ||
      !volunteer.user.isActive ||
      volunteer.teamMemberships.length === 0
    ) {
      throw new HttpError(
        403,
        'You are not a member of a team assigned to this task'
      );
    }
  }

  return taskRepository.update(taskId, { status });
}
