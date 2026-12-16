import * as stockMovementsService from '../services/stock-movements.service.js';

export async function getAllStockMovements(req, res) {
  const movements = await stockMovementsService.listStockMovements();

  res.status(200).json(movements);
}

export async function getStockMovementById(req, res) {
  const movement = await stockMovementsService.getStockMovement(req.params.id);

  res.status(200).json(movement);
}

export async function createStockMovement(req, res) {
  const movement = await stockMovementsService.createStockMovement(
    req.body,
    req.user.id
  );

  res.status(201).json(movement);
}
