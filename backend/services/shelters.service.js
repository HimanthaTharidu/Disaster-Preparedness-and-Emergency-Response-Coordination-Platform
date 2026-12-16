import * as shelters from '../repositories/shelters.repository.js';
import { HttpError } from '../utils/httpError.js';

export async function listShelters({ status } = {}) {
  return shelters.list({ status });
}

export async function getShelter(id) {
  const shelter = await shelters.findById(id);

  if (!shelter) {
    throw new HttpError(404, 'Shelter not found');
  }

  return shelter;
}

export async function createShelter(data) {
  return shelters.create(data);
}

export async function updateShelter(id, data) {
  const existingShelter = await getShelter(id);

  const newCapacity = data.capacity ?? existingShelter.capacity;
  const newOccupancy = data.occupancy ?? existingShelter.occupancy;

  if (newOccupancy > newCapacity) {
    throw new HttpError(
      400,
      'Shelter occupancy cannot exceed its capacity'
    );
  }

  return shelters.update(id, data);
}
