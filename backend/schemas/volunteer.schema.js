
import { z } from 'zod';

export const createAreaSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).optional(),
});

export const updateAreaSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(500).nullable().optional(),
  isActive: z.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0);

export const createSkillSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).optional(),
});

export const updateSkillSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(500).nullable().optional(),
  isActive: z.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0);



export const updateAvailabilitySchema = z.object({
  availability: z.enum([
    'available',
    'unavailable',
    'busy',
  ]),
});

export const updateVolunteerAreaSchema = z.object({
  areaId: z.uuid(),
});


export const updateVolunteerSkillsSchema = z.object({
  skillIds: z.array(z.uuid()).min(1).max(20),
}).refine(
  (data) => new Set(data.skillIds).size === data.skillIds.length,
  {
    message: 'Duplicate skill IDs are not allowed',
    path: ['skillIds'],
  }
);


export const updateVolunteerProfileSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  phoneNumber: z
    .string()
    .trim()
    .min(7)
    .max(20)
    .regex(/^[+]?[-\d\s().]+$/)
    .nullable()
    .optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one profile field must be provided',
  }
);
