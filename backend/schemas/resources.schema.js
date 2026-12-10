
import { z } from 'zod';

const resourceFields = {
  name: z.string().trim().min(1).max(100),
  category: z.string().trim().min(1).max(100),
  unit: z.string().trim().min(1).max(30),
  description: z.string().trim().optional(),
};

export const createResourceSchema = z.object({
  ...resourceFields,
});

export const updateResourceSchema = z.object({
  name: resourceFields.name.optional(),
  category: resourceFields.category.optional(),
  unit: resourceFields.unit.optional(),
  description: resourceFields.description.optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one field must be provided',
  }
);
