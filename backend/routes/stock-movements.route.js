import { Router } from 'express';
import {
  getAllStockMovements,
  getStockMovementById,
  createStockMovement,
} from '../controllers/stock-movements.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createStockMovementSchema } from '../schemas/stock-movements.schema.js';

const router = Router();

router.use(requireAuth);

router.get('/', getAllStockMovements);

router.get('/:id', getStockMovementById);

router.post(
  '/',
  requireRole('operator', 'admin'),
  validate(createStockMovementSchema),
  createStockMovement
);

export default router;
