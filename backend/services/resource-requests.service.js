
import * as resourceRequests from '../repositories/resource-requests.repository.js';
import { prisma } from '../db/prisma.js';
import { HttpError } from '../utils/httpError.js';

export async function listResourceRequests(user) {
  if (user.role === 'field') {
    return resourceRequests.list(user.id);
  }

  return resourceRequests.list();
}

export async function getResourceRequest(id, user) {
  const request = await resourceRequests.findById(id);

  if (!request) {
    throw new HttpError(404, 'Resource request not found');
  }

  if (user.role === 'field' && request.requestedById !== user.id) {
    throw new HttpError(403, 'You do not have access to this request');
  }

  return request;
}

export async function createResourceRequest(data, userId) {
  const resourceIds = [...new Set(data.items.map((item) => item.resourceId))];

  if (resourceIds.length !== data.items.length) {
    throw new HttpError(400, 'A resource cannot be included more than once');
  }

  const existingResources = await prisma.resource.findMany({
    where: {
      id: {
        in: resourceIds,
      },
    },
    select: {
      id: true,
    },
  });

  if (existingResources.length !== resourceIds.length) {
    throw new HttpError(404, 'One or more resources were not found');
  }

  return resourceRequests.create({
    ...data,
    requestedById: userId,
  });
}

export async function updateResourceRequestStatus(id, status) {
  const existingRequest = await resourceRequests.findById(id);

  if (!existingRequest) {
    throw new HttpError(404, 'Resource request not found');
  }

  const allowedTransitions = {
    pending: ['approved', 'rejected', 'cancelled'],
    approved: ['cancelled'],
    rejected: [],
    fulfilled: [],
    cancelled: [],
  };

  if (!allowedTransitions[existingRequest.status]?.includes(status)) {
    throw new HttpError(
      400,
      `Cannot change request status from ${existingRequest.status} to ${status}`
    );
  }

  return resourceRequests.updateStatus(id, status);
}

export async function cancelOwnResourceRequest(id, user) {
  const request = await resourceRequests.findById(id);

  if (!request) {
    throw new HttpError(404, 'Resource request not found');
  }

  if (request.requestedById !== user.id) {
    throw new HttpError(403, 'You can only cancel your own requests');
  }

  if (request.status !== 'pending') {
    throw new HttpError(400, 'Only pending requests can be cancelled');
  }

  return resourceRequests.updateStatus(id, 'cancelled');
}
