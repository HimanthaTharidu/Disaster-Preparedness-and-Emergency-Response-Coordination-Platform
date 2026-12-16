
import { Router } from 'express';
import * as skillsController from '../controllers/skills.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createSkillSchema,
  updateSkillSchema,
} from '../schemas/volunteer.schema.js';

const router = Router();

router.get('/', skillsController.getSkills);

router.post(
  '/',
  requireAuth,
  requireRole('admin'),
  validate(createSkillSchema),
  skillsController.createSkill
);

router.patch(
  '/:id',
  requireAuth,
  requireRole('admin'),
  validate(updateSkillSchema),
  skillsController.updateSkill
);

export default router;
