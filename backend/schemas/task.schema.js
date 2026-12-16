
import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().max(1000).optional(),
  areaId: z.uuid(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  dueDate: z.iso.datetime().optional(),
  teamIds: z.array(z.uuid()).min(1).max(100),
}).refine(
  (data) => new Set(data.teamIds).size === data.teamIds.length,
  {
    message: 'Duplicate team IDs are not allowed',
    path: ['teamIds'],
  }
);


export const updateTaskSchema = z.object({
  title: z.string().trim().min(3).max(150).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  areaId: z.uuid().optional(),
  priority: z.enum([
    'low',
    'medium',
    'high',
    'critical',
  ]).optional(),
  dueDate: z.iso.datetime().nullable().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one task field must be provided',
  }
);

export const updateTaskTeamsSchema = z.object({
  teamIds: z.array(z.uuid()).min(1).max(100),
}).refine(
  (data) => new Set(data.teamIds).size === data.teamIds.length,
  {
    message: 'Duplicate team IDs are not allowed',
    path: ['teamIds'],
  }
);

export const taskQuerySchema = z.object({
  status: z.enum([
    'pending',
    'in_progress',
    'completed',
    'cancelled',
  ]).optional(),
  priority: z.enum([
    'low',
    'medium',
    'high',
    'critical',
  ]).optional(),
  areaId: z.uuid().optional(),
});

export const updateTaskStatusSchema = z.object({
  status: z.enum([
    'pending',
    'in_progress',
    'completed',
    'cancelled',
  ]),
});
