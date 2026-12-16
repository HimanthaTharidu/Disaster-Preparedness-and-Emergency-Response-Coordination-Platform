
import { z } from 'zod';

export const createInventorySchema = z.object({
  resourceId: z.string().uuid('Invalid resource ID'),
  depotId: z.string().uuid('Invalid depot ID'),
  quantity: z.number().int().min(0, 'Quantity cannot be negative'),
});

export const updateInventorySchema = z.object({
  quantity: z.number().int().min(0, 'Quantity cannot be negative'),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one field must be provided',
  }
);

export const inventoryQuerySchema = z.object({
  resourceId: z.string().uuid().optional(),
  depotId: z.string().uuid().optional(),
});
