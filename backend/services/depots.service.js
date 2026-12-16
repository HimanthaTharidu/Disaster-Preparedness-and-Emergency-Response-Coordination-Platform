import * as depots from '../repositories/depots.repository.js';
import { HttpError } from '../utils/httpError.js';

export async function listDepots() {
  return depots.list();
}

export async function getDepot(id) {
  const depot = await depots.findById(id);

  if (!depot) {
    throw new HttpError(404, 'Depot not found');
  }

  return depot;
}

export async function createDepot(data) {
  const existingDepot = await depots.findByNameAndLocation(
    data.name,
    data.location
  );

  if (existingDepot) {
    throw new HttpError(409, 'Depot already exists at this location');
  }

  return depots.create(data);
}

export async function updateDepot(id, data) {
  const existingDepot = await getDepot(id);

  const updatedName = data.name ?? existingDepot.name;
  const updatedLocation = data.location ?? existingDepot.location;

  if (
    updatedName !== existingDepot.name ||
    updatedLocation !== existingDepot.location
  ) {
    const duplicateDepot = await depots.findByNameAndLocation(
      updatedName,
      updatedLocation
    );

    if (duplicateDepot && duplicateDepot.id !== id) {
      throw new HttpError(409, 'Another depot already exists at this location');
    }
  }

  return depots.update(id, data);
}

export async function deleteDepot(id) {
  await getDepot(id);

  try {
    await depots.remove(id);
  } catch (error) {
    if (error.code === 'P2003' || error.code === 'P2014') {
      throw new HttpError(
        409,
        'Cannot delete a depot that is being used by inventory or stock movements'
      );
    }

    throw error;
  }
}
