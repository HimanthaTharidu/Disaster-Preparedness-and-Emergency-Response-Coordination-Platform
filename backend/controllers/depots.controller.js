import * as depotsService from '../services/depots.service.js';

export async function list(req, res) {
  const depots = await depotsService.listDepots();

  res.json({
    depots,
  });
}

export async function detail(req, res) {
  const depot = await depotsService.getDepot(req.params.id);

  res.json({
    depot,
  });
}

export async function create(req, res) {
  const depot = await depotsService.createDepot(req.body);

  res.status(201).json({
    depot,
  });
}

export async function update(req, res) {
  const depot = await depotsService.updateDepot(
    req.params.id,
    req.body
  );

  res.json({
    depot,
  });
}

export async function remove(req, res) {
  await depotsService.deleteDepot(req.params.id);

  res.status(204).send();
}
