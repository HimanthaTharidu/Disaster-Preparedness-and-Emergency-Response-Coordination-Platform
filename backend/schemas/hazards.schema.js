
import { z } from 'zod';

export const hazardQuerySchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  isActive: z.enum(['true', 'false']).optional(),
});

export const createHazardSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must contain lowercase letters, numbers and hyphens'),
  description: z.string().trim().max(1000).optional(),
});

export const updateHazardSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  slug: z.string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must contain lowercase letters, numbers and hyphens')
    .optional(),
  description: z.string().trim().max(1000).nullable().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided' }
);

export const updateHazardStatusSchema = z.object({
  isActive: z.boolean(),
});
