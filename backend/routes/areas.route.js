
import { Router } from 'express';
import * as areasController from '../controllers/areas.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createAreaSchema,
  updateAreaSchema,
} from '../schemas/volunteer.schema.js';

const router = Router();

router.get('/', areasController.getAreas);

router.post(
  '/',
  requireAuth,
  requireRole('admin'),
  validate(createAreaSchema),
  areasController.createArea
);

router.patch(
  '/:id',
  requireAuth,
  requireRole('admin'),
  validate(updateAreaSchema),
  areasController.updateArea
);

export default router;
