import { Router } from 'express';

import {
  list,
  detail,
  create,
  update,
  remove,
} from '../controllers/resources.controller.js';

import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

import {
  createResourceSchema,
  updateResourceSchema,
} from '../schemas/resources.schema.js';

const router = Router();

router.use(requireAuth);

router.get('/', list);
router.get('/:id', detail);

router.post(
  '/',
  requireRole('operator', 'admin'),
  validate(createResourceSchema),
  create
);

router.patch(
  '/:id',
  requireRole('operator', 'admin'),
  validate(updateResourceSchema),
  update
);

router.delete(
  '/:id',
  requireRole('admin'),
  remove
);

export default router;
