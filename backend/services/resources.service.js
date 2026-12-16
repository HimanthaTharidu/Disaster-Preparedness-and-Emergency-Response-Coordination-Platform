
import * as resources from '../repositories/resources.repository.js';
import { HttpError } from '../utils/httpError.js';

export async function listResources() {
  return resources.list();
}

export async function getResource(id) {
  const resource = await resources.findById(id);

  if (!resource) {
    throw new HttpError(404, 'Resource not found');
  }

  return resource;
}

export async function createResource(data) {
  const existingResource = await resources.findByName(data.name);

  if (existingResource) {
    throw new HttpError(409, 'Resource already exists');
  }

  return resources.create(data);
}

export async function updateResource(id, data) {
  const existingResource = await getResource(id);

  if (data.name && data.name !== existingResource.name) {
    const duplicateResource = await resources.findByName(data.name);

    if (duplicateResource) {
      throw new HttpError(409, 'Resource name already exists');
    }
  }

  return resources.update(id, data);
}

export async function deleteResource(id) {
  await getResource(id);

  try {
    await resources.remove(id);
  } catch (error) {
    if (error.code === 'P2003' || error.code === 'P2014') {
      throw new HttpError(
        409,
        'Cannot delete a resource that is being used by inventory or other records'
      );
    }

    throw error;
  }
}
