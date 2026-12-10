
import * as areas from '../repositories/areas.repository.js';
import { HttpError } from '../utils/httpError.js';

export async function getAreas() {
  return areas.findAllActive();
}

export async function createArea(data) {
  try {
    return await areas.create(data);
  } catch (error) {
    if (error.code === 'P2002') {
      throw new HttpError(409, 'An area with this name already exists');
    }
    throw error;
  }
}

export async function updateArea(id, data) {
  if (!(await areas.findById(id))) {
    throw new HttpError(404, 'Area not found');
  }

  try {
    return await areas.update(id, data);
  } catch (error) {
    if (error.code === 'P2002') {
      throw new HttpError(409, 'An area with this name already exists');
    }
    throw error;
  }
}
