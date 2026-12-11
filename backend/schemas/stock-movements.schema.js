import { z } from 'zod';

export const createStockMovementSchema = z.object({
  resourceId: z.string().uuid('Invalid resource ID'),
  type: z.enum(['received', 'distributed', 'transferred', 'adjustment']),
  quantity: z.number().int().positive('Quantity must be greater than zero'),
  fromDepotId: z.string().uuid('Invalid source depot ID').optional(),
  toDepotId: z.string().uuid('Invalid destination depot ID').optional(),
  notes: z.string().max(1000).optional(),
}).superRefine((data, ctx) => {
  if (data.type === 'received') {
    if (!data.toDepotId) {
      ctx.addIssue({
        code: 'custom',
        path: ['toDepotId'],
        message: 'Destination depot is required for receiving stock',
      });
    }

    if (data.fromDepotId) {
      ctx.addIssue({
        code: 'custom',
        path: ['fromDepotId'],
        message: 'Source depot is not allowed for receiving stock',
      });
    }
  }

  if (data.type === 'distributed') {
    if (!data.fromDepotId) {
      ctx.addIssue({
        code: 'custom',
        path: ['fromDepotId'],
        message: 'Source depot is required for distribution',
      });
    }

    if (data.toDepotId) {
      ctx.addIssue({
        code: 'custom',
        path: ['toDepotId'],
        message: 'Destination depot is not allowed for distribution',
      });
    }
  }

  if (data.type === 'transferred') {
    if (!data.fromDepotId || !data.toDepotId) {
      ctx.addIssue({
        code: 'custom',
        path: ['fromDepotId'],
        message: 'Both source and destination depots are required for transfer',
      });
    }

    if (data.fromDepotId && data.toDepotId && data.fromDepotId === data.toDepotId) {
      ctx.addIssue({
        code: 'custom',
        path: ['toDepotId'],
        message: 'Source and destination depots must be different',
      });
    }
  }

  if (data.type === 'adjustment') {
    if (!data.toDepotId && !data.fromDepotId) {
      ctx.addIssue({
        code: 'custom',
        path: ['toDepotId'],
        message: 'A depot is required for stock adjustment',
      });
    }

    if (data.fromDepotId && data.toDepotId) {
      ctx.addIssue({
        code: 'custom',
        path: ['toDepotId'],
        message: 'Provide only one depot for stock adjustment',
      });
    }
  }
});
