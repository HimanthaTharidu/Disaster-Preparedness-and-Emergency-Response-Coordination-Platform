
import * as hazardsService from '../services/hazards.service.js';

export async function list(req, res) {
  const items = await hazardsService.listHazards(res.locals.query);
  res.status(200).json({ items });
}

export async function detail(req, res) {
  const item = await hazardsService.getHazard(req.params.id);
  res.status(200).json({ item });
}

export async function create(req, res) {
  const item = await hazardsService.createHazard(req.body);
  res.status(201).json({
    message: 'Hazard type created successfully',
    item,
  });
}

export async function update(req, res) {
  const item = await hazardsService.updateHazard(req.params.id, req.body);
  res.status(200).json({
    message: 'Hazard type updated successfully',
    item,
  });
}

export async function updateStatus(req, res) {
  const item = await hazardsService.updateHazardStatus(
    req.params.id,
    req.body.isActive
  );

  res.status(200).json({
    message: `Hazard type ${item.isActive ? 'activated' : 'deactivated'} successfully`,
    item,
  });
}

export async function remove(req, res) {
  await hazardsService.deleteHazard(req.params.id);
  res.status(200).json({
    message: 'Hazard type deleted successfully',
  });
}
