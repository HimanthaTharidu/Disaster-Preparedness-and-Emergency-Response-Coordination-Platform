
import { Router } from 'express';
import * as teamsController from '../controllers/teams.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createTeamSchema,
  updateTeamSchema,
  updateTeamMembersSchema,

} from '../schemas/team.schema.js';

const router = Router();

router.post(
  '/',
  requireAuth,
  requireRole('admin'),
  validate(createTeamSchema),
  teamsController.createTeam
);

router.get(
  '/',
  requireAuth,
  requireRole('admin'),
  teamsController.getAllTeams
);

router.get(
  '/:id',
  requireAuth,
  requireRole('admin'),
  teamsController.getTeamById
);

router.patch(
  '/:id',
  requireAuth,
  requireRole('admin'),
  validate(updateTeamSchema),
  teamsController.updateTeam
);
router.put(
  '/:id/members',
  requireAuth,
  requireRole('admin'),
  validate(updateTeamMembersSchema),
  teamsController.updateTeamMembers
);
export default router;
