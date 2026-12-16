
import * as areasService from '../services/areas.service.js';

export async function getAreas(req, res) {
  res.json({ areas: await areasService.getAreas() });
}

export async function createArea(req, res) {
  res.status(201).json({
    area: await areasService.createArea(req.body),
  });
}

export async function updateArea(req, res) {
  res.json({
    area: await areasService.updateArea(req.params.id, req.body),
  });
}
