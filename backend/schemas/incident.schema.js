
import { z } from 'zod';

const incidentFields = {
  title: z.string().trim().min(1).max(200),

  hazard: z.string().trim().min(1).max(100),

  priority: z.enum([
    'critical',
    'high',
    'medium',
    'low',
  ]),

  status: z.enum([
    'reported',
    'new',
    'verified',
    'assigned',
    'resolved',
  ]),

  place: z.string().trim().min(1).max(200),

  lat: z.number().min(-90).max(90),

  lng: z.number().min(-180).max(180),

  description: z.string().trim().min(1),

  peopleAtRisk: z.number().int().min(0),
};

export const incidentQuerySchema = z.object({
  status: incidentFields.status.optional(),
  priority: incidentFields.priority.optional(),
});

export const createIncidentSchema = z.object({
  title: incidentFields.title,
  hazard: incidentFields.hazard,
  priority: incidentFields.priority,
  status: incidentFields.status.default('reported'),
  place: incidentFields.place,
  lat: incidentFields.lat,
  lng: incidentFields.lng,
  description: incidentFields.description,
  peopleAtRisk: incidentFields.peopleAtRisk,
});

export const updateIncidentSchema = z.object({
  title: incidentFields.title.optional(),
  hazard: incidentFields.hazard.optional(),
  priority: incidentFields.priority.optional(),
  status: incidentFields.status.optional(),
  place: incidentFields.place.optional(),
  lat: incidentFields.lat.optional(),
  lng: incidentFields.lng.optional(),
  description: incidentFields.description.optional(),
  peopleAtRisk: incidentFields.peopleAtRisk.optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one field must be provided',
  }
);
