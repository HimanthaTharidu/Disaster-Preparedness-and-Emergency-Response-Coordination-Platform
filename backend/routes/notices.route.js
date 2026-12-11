import { Router } from 'express';
import { create, detail, list, review, submit, update } from '../controllers/notices.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uuidParam, validate } from '../middleware/validate.js';
import { createNoticeSchema, noticeQuerySchema, updateNoticeSchema } from '../schemas/notices.schema.js';
import { z } from 'zod';

const router = Router();
router.use(requireAuth);
router.param('id', uuidParam);

router.get('/', validate(noticeQuerySchema, 'query'), list);
router.get('/:id', detail);
router.post('/', requireRole('operator', 'admin'), validate(createNoticeSchema), create);
router.patch('/:id', requireRole('operator', 'admin'), validate(updateNoticeSchema), update);
router.post('/:id/submit', requireRole('operator', 'admin'), submit);
router.post('/:id/review', requireRole('admin'), validate(z.object({ status: z.enum(['approved', 'rejected']) })), review);

export default router;
