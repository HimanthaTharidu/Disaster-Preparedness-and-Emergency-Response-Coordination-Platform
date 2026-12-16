import { Router } from 'express';
import {
  create,
  detail,
  draftNotice,
  list,
  review,
} from '../controllers/news-review.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createNewsReviewSchema,
  newsReviewQuerySchema,
  reviewNewsSchema,
} from '../schemas/news-review.schema.js';

const router = Router();
router.use(requireAuth, requireRole('operator', 'admin'));

router.get('/', validate(newsReviewQuerySchema, 'query'), list);
router.get('/:id', detail);
router.post('/', validate(createNewsReviewSchema), create);
router.post('/:id/review', validate(reviewNewsSchema), review);
router.post('/:id/draft-notice', draftNotice);

export default router;
