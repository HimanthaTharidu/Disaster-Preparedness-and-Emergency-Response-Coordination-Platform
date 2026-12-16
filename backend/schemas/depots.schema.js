import { z } from 'zod';

const depotFields = {
  name: z.string().trim().min(1).max(100),
  location: z.string().trim().min(1).max(200),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
};

export const createDepotSchema = z.object({
  ...depotFields,
});

export const updateDepotSchema = z.object({
  name: depotFields.name.optional(),
  location: depotFields.location.optional(),
  lat: depotFields.lat,
  lng: depotFields.lng,
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one field must be provided',
  }
);
