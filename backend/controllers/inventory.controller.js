import * as inventoryService from '../services/inventory.service.js';

export async function list(req, res) {
  res.json({
    inventory: await inventoryService.listInventory(res.locals.query),
  });
}

export async function detail(req, res) {
  res.json({
    inventory: await inventoryService.getInventory(req.params.id),
  });
}

export async function create(req, res) {
  const record = await inventoryService.createInventory(req.body);

  res.status(201).json({
    inventory: record,
  });
}

export async function update(req, res) {
  const record = await inventoryService.updateInventory(
    req.params.id,
    req.body
  );

  res.json({
    inventory: record,
  });
}
