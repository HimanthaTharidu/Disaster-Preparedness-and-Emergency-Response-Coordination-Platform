
import { Router } from 'express';

import {
  list,
  detail,
  create,
  update,
  updateStatus,
  remove,
} from '../controllers/hazards.controller.js';

import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate, uuidParam } from '../middleware/validate.js';


import {
  hazardQuerySchema,
  createHazardSchema,
  updateHazardSchema,
  updateHazardStatusSchema,
} from '../schemas/hazards.schema.js';

const router = Router();
router.param('id', uuidParam);

router.use(requireAuth);

router.get('/', validate(hazardQuerySchema, 'query'), list);

router.get('/:id', detail);

router.post(
  '/',
  requireRole('operator', 'admin'),
  validate(createHazardSchema),
  create
);

router.patch(
  '/:id',
  requireRole('operator', 'admin'),
  validate(updateHazardSchema),
  update
);

router.patch(
  '/:id/status',
  requireRole('operator', 'admin'),
  validate(updateHazardStatusSchema),
  updateStatus
);

router.delete(
  '/:id',
  requireRole('admin'),
  remove
);

export default router;
