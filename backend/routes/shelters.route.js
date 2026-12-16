import { Router } from 'express';

import {
  list,
  detail,
  create,
  update,
} from '../controllers/shelters.controller.js';

import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

import {
  shelterQuerySchema,
  createShelterSchema,
  updateShelterSchema,
} from '../schemas/shelter.schema.js';

const router = Router();

router.use(requireAuth);

router.get('/', validate(shelterQuerySchema, 'query'), list);

router.get('/:id', detail);

router.post(
  '/',
  requireRole('operator', 'admin'),
  validate(createShelterSchema),
  create
);

router.patch(
  '/:id',
  requireRole('operator', 'admin'),
  validate(updateShelterSchema),
  update
);

export default router;
