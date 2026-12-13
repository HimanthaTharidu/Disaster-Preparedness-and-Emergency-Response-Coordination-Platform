
import * as hazards from '../repositories/hazards.repository.js';
import { HttpError } from '../utils/httpError.js';

function handleDuplicateError(error) {
  if (error.code === 'P2002') {
    throw new HttpError(409, 'A hazard type with this name or slug already exists');
  }

  throw error;
}

export function listHazards(query) {
  return hazards.list(query);
}

export async function getHazard(id) {
  const hazard = await hazards.findById(id);

  if (!hazard) {
    throw new HttpError(404, 'Hazard type not found');
  }

  return hazard;
}

export async function createHazard(data) {
  try {
    return await hazards.create(data);
  } catch (error) {
    handleDuplicateError(error);
  }
}

export async function updateHazard(id, data) {
  await getHazard(id);

  try {
    return await hazards.update(id, data);
  } catch (error) {
    handleDuplicateError(error);
  }
}

export async function updateHazardStatus(id, isActive) {
  await getHazard(id);

  return hazards.updateStatus(id, isActive);
}

export async function deleteHazard(id) {
  const hazard = await getHazard(id);

  const references = await hazards.countReferences(
    hazard.name,
    hazard.slug
  );

  if (references > 0) {
    throw new HttpError(
      409,
      'Cannot delete this hazard type because it is being used by existing incidents or notices. Deactivate it instead.'
    );
  }

  return hazards.remove(id);
}