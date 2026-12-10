import { Router } from 'express';

import {
  list,
  detail,
  create,
  update,
  remove,
} from '../controllers/incidents.controller.js';

import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

import {
  incidentQuerySchema,
  createIncidentSchema,
  updateIncidentSchema,
} from '../schemas/incident.schema.js';

const router = Router();

router.use(requireAuth);

router.get(
  '/',
  requireRole('operator', 'admin'),
  validate(incidentQuerySchema, 'query'),
  list
);

router.get('/:id', detail);

router.post(
  '/',
  requireRole('operator', 'admin'),
  validate(createIncidentSchema),
  create
);

router.patch(
  '/:id',
  requireRole('operator', 'admin'),
  validate(updateIncidentSchema),
  update
);

router.delete(
  '/:id',
  requireRole('admin'),
  remove
);

export default router;
