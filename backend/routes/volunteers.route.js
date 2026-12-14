
import { Router } from 'express';

import {
  getMyProfile,
  updateMyAvailability,
  updateMyArea,
  updateMySkills,
  updateMyProfile,
  deactivateMyAccount,
  getAllVolunteers,
} from '../controllers/volunteers.controller.js';

import {
  updateAvailabilitySchema,
  updateVolunteerAreaSchema,
  updateVolunteerSkillsSchema,
  updateVolunteerProfileSchema,
} from '../schemas/volunteer.schema.js';

import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get(
  '/me',
  requireAuth,
  requireRole('field'),
  getMyProfile
);

router.patch(
  '/me/availability',
  requireAuth,
  requireRole('field'),
  validate(updateAvailabilitySchema),
  updateMyAvailability
);

router.patch(
  '/me/area',
  requireAuth,
  requireRole('field'),
  validate(updateVolunteerAreaSchema),
  updateMyArea
);

router.patch(
  '/me/skills',
  requireAuth,
  requireRole('field'),
  validate(updateVolunteerSkillsSchema),
  updateMySkills
);

router.patch(
  '/me/profile',
  requireAuth,
  requireRole('field'),
  validate(updateVolunteerProfileSchema),
  updateMyProfile
);

router.post(
  '/me/deactivate',
  requireAuth,
  requireRole('field'),
  deactivateMyAccount
);

router.get(
  "/",
  requireAuth,
  requireRole("admin"),
  getAllVolunteers
);

export default router;
