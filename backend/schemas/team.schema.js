
import { z } from 'zod';

export const createTeamSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).optional(),
  areaId: z.uuid(),
  leaderId: z.uuid(),
  memberIds: z.array(z.uuid()).min(1).max(100),
}).refine(
  (data) => new Set(data.memberIds).size === data.memberIds.length,
  {
    message: 'Duplicate volunteer IDs are not allowed',
    path: ['memberIds'],
  }
).refine(
  (data) => data.memberIds.includes(data.leaderId),
  {
    message: 'The team leader must also be a team member',
    path: ['leaderId'],
  }
);

export const updateTeamSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(500).nullable().optional(),
  areaId: z.uuid().optional(),
  leaderId: z.uuid().optional(),
  status: z.enum(['active', 'inactive']).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one team field must be provided',
  }
);

export const updateTeamMembersSchema = z.object({
  memberIds: z.array(z.uuid()).min(1).max(100),
}).refine(
  (data) => new Set(data.memberIds).size === data.memberIds.length,
  {
    message: 'Duplicate volunteer IDs are not allowed',
    path: ['memberIds'],
  }
);
