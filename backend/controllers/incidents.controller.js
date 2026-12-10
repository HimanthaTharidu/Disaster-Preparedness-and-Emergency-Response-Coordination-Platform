import * as incidentsService from '../services/incidents.service.js';

export async function list(req, res) {
  res.json({
    incidents: await incidentsService.listIncidents(res.locals.query),
  });
}

export async function detail(req, res) {
  res.json({
    incident: await incidentsService.getIncident(req.params.id),
  });
}

export async function create(req, res) {
  const incident = await incidentsService.createIncident(req.body);

  res.status(201).json({ incident });
}

export async function update(req, res) {
  const incident = await incidentsService.updateIncident(
    req.params.id,
    req.body
  );

  res.json({ incident });
}
