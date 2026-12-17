import { readFileSync } from 'node:fs';
import { hashPassword } from '../utils/password.js';
import { prisma, pool } from '../db/prisma.js';

function readJson(name) {
  return JSON.parse(
    readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')
  );
}

const fixtures = {
  users: readJson('users'),
  areas: readJson('areas'),
  skills: readJson('skills'),
  volunteers: readJson('volunteers'),
  volunteerSkills: readJson('volunteerSkills'),
  teams: readJson('teams'),
  teamMembers: readJson('teamMembers'),
  incidents: readJson('incidents'),
  shelters: readJson('shelters'),
  tasks: readJson('tasks'),
  taskTeams: readJson('taskTeams'),
  resources: readJson('resources'),
  depots: readJson('depots'),
  inventory: readJson('inventory'),
  resourceRequests: readJson('resourceRequests'),
  resourceRequestItems: readJson('resourceRequestItems'),
  stockMovements: readJson('stockMovements'),
  notices: readJson('notices'),
  hazardTypes: readJson('hazardTypes'),
};

const asDate = (value) => (value ? new Date(value) : value);

async function main() {
  const users = await Promise.all(
    fixtures.users.map(async ({ password, ...user }) => ({
      ...user,
      email: user.email.trim().toLowerCase(),
      passwordHash: await hashPassword(password),
    }))
  );

  await prisma.$transaction(async (tx) => {
    // Parent records first: users, areas, skills, resources, and depots.
    for (const user of users) {
      await tx.user.upsert({
        where: { id: user.id },
        create: user,
        update: user,
      });
    }

    for (const area of fixtures.areas) {
      await tx.area.upsert({
        where: { id: area.id },
        create: area,
        update: {
          name: area.name,
          description: area.description,
          isActive: area.isActive,
        },
      });
    }

    for (const skill of fixtures.skills) {
      await tx.skill.upsert({
        where: { id: skill.id },
        create: skill,
        update: {
          name: skill.name,
          description: skill.description,
          isActive: skill.isActive,
        },
      });
    }

    for (const resource of fixtures.resources) {
      await tx.resource.upsert({
        where: { id: resource.id },
        create: resource,
        update: {
          name: resource.name,
          category: resource.category,
          unit: resource.unit,
          description: resource.description,
        },
      });
    }

    for (const depot of fixtures.depots) {
      await tx.depot.upsert({
        where: { id: depot.id },
        create: depot,
        update: {
          name: depot.name,
          location: depot.location,
          lat: depot.lat,
          lng: depot.lng,
        },
      });
    }

    // Volunteer and team relations.
    for (const volunteer of fixtures.volunteers) {
      await tx.volunteer.upsert({
        where: { id: volunteer.id },
        create: volunteer,
        update: {
          userId: volunteer.userId,
          areaId: volunteer.areaId,
          availability: volunteer.availability,
          profilePhotoUrl: volunteer.profilePhotoUrl,
        },
      });
    }

    for (const link of fixtures.volunteerSkills) {
      await tx.volunteerSkill.upsert({
        where: {
          volunteerId_skillId: {
            volunteerId: link.volunteerId,
            skillId: link.skillId,
          },
        },
        create: link,
        update: {},
      });
    }

    for (const team of fixtures.teams) {
      await tx.team.upsert({
        where: { id: team.id },
        create: team,
        update: {
          name: team.name,
          description: team.description,
          areaId: team.areaId,
          leaderId: team.leaderId,
          status: team.status,
        },
      });
    }

    for (const link of fixtures.teamMembers) {
      await tx.teamMember.upsert({
        where: {
          teamId_volunteerId: {
            teamId: link.teamId,
            volunteerId: link.volunteerId,
          },
        },
        create: link,
        update: {},
      });
    }

    // Existing operational fixtures and task-to-team assignments.
    for (const incident of fixtures.incidents) {
      const data = { ...incident, reportedAt: asDate(incident.reportedAt) };
      await tx.incident.upsert({
        where: { id: incident.id },
        create: data,
        update: data,
      });
    }

    for (const shelter of fixtures.shelters) {
      await tx.shelter.upsert({
        where: { id: shelter.id },
        create: shelter,
        update: shelter,
      });
    }

    for (const task of fixtures.tasks) {
      const data = { ...task, dueDate: asDate(task.dueDate) };
      await tx.task.upsert({
        where: { id: task.id },
        create: data,
        update: data,
      });
    }

    for (const link of fixtures.taskTeams) {
      await tx.taskTeam.upsert({
        where: {
          taskId_teamId: { taskId: link.taskId, teamId: link.teamId },
        },
        create: link,
        update: {},
      });
    }

    // Resource inventory, requests, and movement history.
    for (const row of fixtures.inventory) {
      await tx.inventory.upsert({
        where: { id: row.id },
        create: row,
        update: {
          resourceId: row.resourceId,
          depotId: row.depotId,
          quantity: row.quantity,
        },
      });
    }

    for (const request of fixtures.resourceRequests) {
      const data = {
        ...request,
        requestedAt: asDate(request.requestedAt),
        updatedAt: asDate(request.updatedAt),
      };
      await tx.resourceRequest.upsert({
        where: { id: request.id },
        create: data,
        update: data,
      });
    }

    for (const item of fixtures.resourceRequestItems) {
      await tx.resourceRequestItem.upsert({
        where: {
          requestId_resourceId: {
            requestId: item.requestId,
            resourceId: item.resourceId,
          },
        },
        create: item,
        update: { quantity: item.quantity },
      });
    }

    for (const movement of fixtures.stockMovements) {
      const data = { ...movement, movedAt: asDate(movement.movedAt) };
      await tx.stockMovement.upsert({
        where: { id: movement.id },
        create: data,
        update: data,
      });
    }

    for (const notice of fixtures.notices) {
      const data = {
        ...notice,
        createdAt: asDate(notice.createdAt),
        updatedAt: asDate(notice.updatedAt),
        submittedAt: asDate(notice.submittedAt),
        approvedAt: asDate(notice.approvedAt),
      };
      await tx.notice.upsert({
        where: { id: notice.id },
        create: data,
        update: data,
      });
    }

    // The migration may already have inserted the standard hazard types.
    // Upsert by slug so both a fresh and migrated database can be seeded.
    for (const hazard of fixtures.hazardTypes) {
      await tx.hazardType.upsert({
        where: { slug: hazard.slug },
        create: hazard,
        update: {
          name: hazard.name,
          description: hazard.description,
          isActive: hazard.isActive,
        },
      });
    }
  }, { timeout: 120_000 });

  console.log(
    `Seeded ${users.length} users, ${fixtures.areas.length} areas, ` +
      `${fixtures.skills.length} skills, ${fixtures.volunteers.length} volunteers, ` +
      `${fixtures.teams.length} teams, ${fixtures.tasks.length} tasks, ` +
      `${fixtures.resources.length} resources, ${fixtures.depots.length} depots, ` +
      `${fixtures.inventory.length} inventory rows, ` +
      `${fixtures.resourceRequests.length} resource requests, ` +
      `${fixtures.stockMovements.length} stock movements, ` +
      `${fixtures.notices.length} notices, and ${fixtures.hazardTypes.length} hazard types.`
  );
}

try {
  await main();
} catch (error) {
  console.error('Seeding failed:', error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
  await pool.end();
}
