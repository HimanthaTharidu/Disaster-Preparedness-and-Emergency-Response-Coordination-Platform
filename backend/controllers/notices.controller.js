import * as noticesService from '../services/notices.service.js';

export async function list(req, res) {
  const notices = await noticesService.listNotices(res.locals.query, req.user);
  res.status(200).json({ notices });
}

export async function detail(req, res) {
  const notice = await noticesService.getNotice(req.params.id, req.user);
  res.status(200).json({ notice });
}

export async function create(req, res) {
  const notice = await noticesService.createNotice(req.body, req.user.id);
  res.status(201).json({ message: 'Notice saved as draft', notice });
}

export async function update(req, res) {
  const notice = await noticesService.updateNotice(req.params.id, req.body, req.user);
  res.status(200).json({ message: 'Draft updated successfully', notice });
}

export async function submit(req, res) {
  const notice = await noticesService.submitNotice(req.params.id, req.user);
  res.status(200).json({ message: 'Notice submitted for approval', notice });
}

export async function review(req, res) {
  const notice = await noticesService.reviewNotice(req.params.id, req.body.status, req.user.id);
  res.status(200).json({ message: `Notice ${notice.status}`, notice });
}
