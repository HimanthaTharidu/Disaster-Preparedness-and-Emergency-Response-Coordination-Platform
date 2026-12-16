import * as resourceRequestsService from '../services/resource-requests.service.js';

export async function getAllResourceRequests(req, res) {
  const requests = await resourceRequestsService.listResourceRequests(req.user);

  res.status(200).json({
    requests,
  });
}

export async function getResourceRequestById(req, res) {
  const request = await resourceRequestsService.getResourceRequest(
    req.params.id,
    req.user
  );

  res.status(200).json({
    request,
  });
}

export async function createResourceRequest(req, res) {
  const request = await resourceRequestsService.createResourceRequest(
    req.body,
    req.user.id
  );

  res.status(201).json({
    message: 'Resource request created successfully',
    request,
  });
}

export async function updateResourceRequestStatus(req, res) {
  const request = await resourceRequestsService.updateResourceRequestStatus(
    req.params.id,
    req.body.status
  );

  res.status(200).json({
    message: 'Resource request status updated successfully',
    request,
  });
}

export async function cancelOwnResourceRequest(req, res) {
  const request = await resourceRequestsService.cancelOwnResourceRequest(
    req.params.id,
    req.user
  );

  res.status(200).json({
    message: 'Resource request cancelled successfully',
    request,
  });
}
