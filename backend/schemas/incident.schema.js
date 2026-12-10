import { z } from 'zod';

const incidentStatus = z.enum([
  'reported',
  'new',
  'verified',
  'assigned',
  'resolved',
]);

const incidentPriority = z.enum([
  'critical',
  'high',
  'medium',
  'low',
]);

export const incidentQuerySchema = z.object({
  status: incidentStatus.optional(),
  priority: incidentPriority.optional(),
});

export const createIncidentSchema = z.object({
  title: z.string().trim().min(1).max(200),
  hazard: z.string().trim().min(1),
  priority: incidentPriority,
  status: incidentStatus.default('reported'),
  place: z.string().trim().min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  description: z.string().trim().min(1),
  peopleAtRisk: z.number().int().min(0),
});
export const updateIncidentSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  hazard: z.string().trim().min(1).optional(),
  priority: incidentPriority.optional(),
  status: incidentStatus.optional(),
  place: z.string().trim().min(1).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  description: z.string().trim().min(1).optional(),
  peopleAtRisk: z.number().int().min(0).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided' }
);
