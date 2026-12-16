
import { Router } from 'express';
import * as taskController from '../controllers/task.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

import {
  createTaskSchema,
  updateTaskSchema,
  updateTaskTeamsSchema,
  updateTaskStatusSchema,
} from '../schemas/task.schema.js';

const router = Router();

// Create task - Admin only
router.post(
  '/',
  requireAuth,
  requireRole('admin'),
  validate(createTaskSchema),
  taskController.createTask
);

// View all tasks - Any authenticated user
router.get(
  '/',
  requireAuth,
  taskController.getAllTasks
);

// View task details - Any authenticated user
router.get(
  '/:id',
  requireAuth,
  taskController.getTaskById
);

// Update task details - Admin only
router.patch(
  '/:id',
  requireAuth,
  requireRole('admin'),
  validate(updateTaskSchema),
  taskController.updateTask
);

// Replace assigned teams - Admin only
router.put(
  '/:id/teams',
  requireAuth,
  requireRole('admin'),
  validate(updateTaskTeamsSchema),
  taskController.updateTaskTeams
);

// Update task status - Admin or assigned team member
router.patch(
  '/:id/status',
  requireAuth,
  validate(updateTaskStatusSchema),
  taskController.updateTaskStatus
);

export default router;
