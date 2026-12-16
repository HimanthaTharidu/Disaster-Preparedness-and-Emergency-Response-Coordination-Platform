import { Router } from 'express';

import {
  getAllResourceRequests,
  getResourceRequestById,
  createResourceRequest,
  updateResourceRequestStatus,
  cancelOwnResourceRequest,
} from '../controllers/resource-requests.controller.js';

import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

import {
  createResourceRequestSchema,
  updateResourceRequestStatusSchema,
} from '../schemas/resource-requests.schema.js';

const router = Router();

router.use(requireAuth);

router.get('/', getAllResourceRequests);

router.get('/:id', getResourceRequestById);

router.post(
  '/',
  validate(createResourceRequestSchema),
  createResourceRequest
);

router.patch(
  '/:id/cancel',
  cancelOwnResourceRequest
);

router.patch(
  '/:id/status',
  requireRole('operator', 'admin'),
  validate(updateResourceRequestStatusSchema),
  updateResourceRequestStatus
);

export default router;
