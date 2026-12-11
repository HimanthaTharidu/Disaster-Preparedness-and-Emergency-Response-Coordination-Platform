import { z } from 'zod';
import * as incidents from '../repositories/incidents.repository.js';
import { HttpError } from '../utils/httpError.js';

export async function listIncidents({ status, priority } = {}) {
  return incidents.list({ status, priority });
}

export async function getIncident(id) {
  if (!z.uuid().safeParse(id).success) {
    throw new HttpError(404, 'Incident not found');
  }

  const incident = await incidents.findById(id);

  if (!incident) {
    throw new HttpError(404, 'Incident not found');
  }

  return incident;
}

export async function createIncident(data) {
  return incidents.create(data);
}

export async function updateIncident(id, data) {
  await getIncident(id);
  return incidents.update(id, data);
}

export async function deleteIncident(id) {
  await getIncident(id);
  await incidents.remove(id);
}
