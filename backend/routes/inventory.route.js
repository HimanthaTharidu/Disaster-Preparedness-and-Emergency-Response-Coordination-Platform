import { Router } from 'express';

import {
  list,
  detail,
  create,
  update,
} from '../controllers/inventory.controller.js';

import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

import {
  inventoryQuerySchema,
  createInventorySchema,
  updateInventorySchema,
} from '../schemas/inventory.schema.js';

const router = Router();

router.use(requireAuth);

router.get(
  '/',
  validate(inventoryQuerySchema, 'query'),
  list
);

router.get(
  '/:id',
  detail
);

router.post(
  '/',
  requireRole('operator', 'admin'),
  validate(createInventorySchema),
  create
);

router.patch(
  '/:id',
  requireRole('operator', 'admin'),
  validate(updateInventorySchema),
  update
);

export default router;
