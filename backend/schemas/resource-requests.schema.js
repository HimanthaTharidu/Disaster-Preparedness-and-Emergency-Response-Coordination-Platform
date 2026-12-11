import { z } from 'zod';

export const createResourceRequestSchema = z.object({
  destination: z.string().min(1).max(200),
  notes: z.string().max(1000).optional(),
  items: z.array(
    z.object({
      resourceId: z.string().uuid('Invalid resource ID'),
      quantity: z.number().int().positive('Quantity must be greater than zero'),
    })
  ).min(1, 'At least one resource item is required'),
});

export const updateResourceRequestStatusSchema = z.object({
  status: z.enum(['approved', 'rejected', 'cancelled']),
});