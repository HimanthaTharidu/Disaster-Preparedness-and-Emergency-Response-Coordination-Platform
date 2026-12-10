import { Router } from 'express';

import {
  list,
  detail,
  create,
  update,
  remove,
} from '../controllers/depots.controller.js';

import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

import {
  createDepotSchema,
  updateDepotSchema,
} from '../schemas/depots.schema.js';

const router = Router();

router.use(requireAuth);

router.get('/', list);

router.get('/:id', detail);


router.post(
  '/',
  requireRole('operator', 'admin'),
  validate(createDepotSchema),
  create
);

// Update a depot - Admin and Operator only
router.patch(
  '/:id',
  requireRole('operator', 'admin'),
  validate(updateDepotSchema),
  update
);

// Delete a depot - Admin only
router.delete(
  '/:id',
  requireRole('admin'),
  remove
);

export default router;
