import * as resourcesService from '../services/resources.service.js';

export async function list(req, res) {
  res.json({
    resources: await resourcesService.listResources(),
  });
}

export async function detail(req, res) {
  res.json({
    resource: await resourcesService.getResource(req.params.id),
  });
}

export async function create(req, res) {
  const resource = await resourcesService.createResource(req.body);

  res.status(201).json({ resource });
}

export async function update(req, res) {
  const resource = await resourcesService.updateResource(
    req.params.id,
    req.body
  );

  res.json({ resource });
}

export async function remove(req, res) {
  await resourcesService.deleteResource(req.params.id);

  res.status(204).send();
}
