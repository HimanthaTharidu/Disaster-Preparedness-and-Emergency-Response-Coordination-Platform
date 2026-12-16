import { readFileSync } from "node:fs";
import { hashPassword } from "../utils/password.js";
import { prisma, pool } from "../db/prisma.js";

function readJson(relativePath) {
  return JSON.parse(
    readFileSync(new URL(relativePath, import.meta.url), "utf8"),
  );
}

const users = readJson("../data/users.json");
const incidents = readJson("../data/incidents.json");
const shelters = readJson("../data/shelters.json");
const areas = readJson("../data/areas.json");
const tasks = readJson("../data/tasks.json");
const skills = readJson("../data/skills.json");
const volunteers = readJson("../data/volunteers.json");
const volunteerSkills = readJson("../data/volunteerSkills.json");
const teams = readJson("../data/teams.json");
const teamMembers = readJson("../data/teamMembers.json");

async function main() {
  // Hash fixture passwords before storing them.
  const usersToSeed = await Promise.all(
    users.map(async ({ password, ...user }) => ({
      ...user,
      email: user.email.toLowerCase(),
      passwordHash: await hashPassword(password),
    })),
  );

  // Use a transaction so all fixture records are applied together.
  await prisma.$transaction(async (tx) => {
    for (const user of usersToSeed) {
      await tx.user.upsert({
        where: { id: user.id },
        create: user,
        update: user,
      });
    }

    for (const incident of incidents) {
      await tx.incident.upsert({
        where: { id: incident.id },
        create: {
          ...incident,
          reportedAt: new Date(incident.reportedAt),
        },
        update: {
          ...incident,
          reportedAt: new Date(incident.reportedAt),
        },
      });
    }

    for (const shelter of shelters) {
      await tx.shelter.upsert({
        where: { id: shelter.id },
        create: shelter,
        update: shelter,
      });
    }

    for (const incident of incidents) {
      await tx.incident.upsert({
        where: { id: incident.id },
        create: {
          ...incident,
          reportedAt: new Date(incident.reportedAt),
        },
        update: {
          ...incident,
          reportedAt: new Date(incident.reportedAt),
        },
      });
    }

    for (const shelter of shelters) {
      await tx.shelter.upsert({
        where: { id: shelter.id },
        create: shelter,
        update: shelter,
      });
    }

    for (const area of areas) {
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

    for (const task of tasks) {
      await tx.task.upsert({
        where: { id: task.id },
        create: task,
        update: task,
      });
    }

    for (const skill of skills) {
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

    for (const volunteer of volunteers) {
      await tx.volunteer.upsert({
        where: { id: volunteer.id },
        create: volunteer,
        update: {
          userId: volunteer.userId,
          areaId: volunteer.areaId,
          availability: volunteer.availability,
        },
      });
    }

    for (const volunteerSkill of volunteerSkills) {
      await tx.volunteerSkill.upsert({
        where: {
          volunteerId_skillId: {
            volunteerId: volunteerSkill.volunteerId,
            skillId: volunteerSkill.skillId,
          },
        },
        create: volunteerSkill,
        update: {},
      });
    }

    for (const team of teams) {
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

    for (const teamMember of teamMembers) {
      await tx.teamMember.upsert({
        where: {
          teamId_volunteerId: {
            teamId: teamMember.teamId,
            volunteerId: teamMember.volunteerId,
          },
        },
        create: teamMember,
        update: {},
      });
    }
  });

  console.log(
    `Seeded ${users.length} users, ${areas.length} areas, ${skills.length} skills, ` +
    `${volunteers.length} volunteers, ${teams.length} teams, ` +
    `${incidents.length} incidents, and ${shelters.length} shelters.`
  );
}

try {
  await main();
} catch (error) {
  console.error("Seeding failed:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
  await pool.end();
}
