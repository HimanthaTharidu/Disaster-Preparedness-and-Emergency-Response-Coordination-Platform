import { z } from 'zod';

const shelterStatus = z.enum([
  'open',
  'almost full',
  'full',
  'closed',
]);

const shelterFields = {
  name: z.string().trim().min(1).max(200),
  place: z.string().trim().min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  capacity: z.number().int().positive(),
  occupancy: z.number().int().min(0),
  status: shelterStatus,
};

export const shelterQuerySchema = z.object({
  status: shelterStatus.optional(),
});

export const createShelterSchema = z.object({
  ...shelterFields,
  occupancy: shelterFields.occupancy.default(0),
  status: shelterFields.status.default('open'),
}).refine(
  (data) => data.occupancy <= data.capacity,
  {
    message: 'Occupancy cannot exceed shelter capacity',
    path: ['occupancy'],
  }
);

export const updateShelterSchema = z.object({
  name: shelterFields.name.optional(),
  place: shelterFields.place.optional(),
  lat: shelterFields.lat.optional(),
  lng: shelterFields.lng.optional(),
  capacity: shelterFields.capacity.optional(),
  occupancy: shelterFields.occupancy.optional(),
  status: shelterFields.status.optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one field must be provided',
  }
);
