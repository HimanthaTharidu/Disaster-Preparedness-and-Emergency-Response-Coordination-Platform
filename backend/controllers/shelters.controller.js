import * as sheltersService from '../services/shelters.service.js';

export async function list(req, res) {
  res.json({
    shelters: await sheltersService.listShelters(res.locals.query),
  });
}

export async function detail(req, res) {
  res.json({
    shelter: await sheltersService.getShelter(req.params.id),
  });
}

export async function create(req, res) {
  const shelter = await sheltersService.createShelter(req.body);

  res.status(201).json({ shelter });
}

export async function update(req, res) {
  const shelter = await sheltersService.updateShelter(
    req.params.id,
    req.body
  );

  res.json({ shelter });
}
