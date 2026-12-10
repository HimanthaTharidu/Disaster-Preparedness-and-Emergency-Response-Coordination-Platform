import * as notices from '../repositories/notices.repository.js';
import { noticeLanguages } from '../schemas/notices.schema.js';
import { HttpError } from '../utils/httpError.js';

export async function listNotices(query, user) {
  if (user.role === 'field' && query.status && query.status !== 'approved') {
    return [];
  }
  return notices.list({
    ...query,
    publicOnly: user.role === 'field',
  });
}

export async function getNotice(id, user) {
  const notice = await notices.findById(id);
  if (!notice || (user.role === 'field' && notice.status !== 'approved')) {
    throw new HttpError(404, 'Notice not found');
  }
  return notice;
}

export function createNotice(data, userId) {
  return notices.create({ ...data, status: 'draft', createdById: userId });
}

export async function updateNotice(id, data, user) {
  const notice = await notices.findById(id);
  if (!notice) throw new HttpError(404, 'Notice not found');
  if (user.role !== 'admin' && notice.createdById !== user.id) {
    throw new HttpError(403, 'You can only edit notices you created');
  }
  if (!['draft', 'rejected'].includes(notice.status)) {
    throw new HttpError(400, 'Only draft or rejected notices can be edited');
  }
  return notices.update(id, {
    ...data,
    // Adding one language must not remove the ones already saved.
    translations: { ...notice.translations, ...data.translations },
    status: 'draft',
    submittedAt: null,
  });
}

export async function submitNotice(id, user) {
  const notice = await notices.findById(id);
  if (!notice) throw new HttpError(404, 'Notice not found');
  if (user.role !== 'admin' && notice.createdById !== user.id) {
    throw new HttpError(403, 'You can only submit notices you created');
  }
  if (!['draft', 'rejected'].includes(notice.status)) {
    throw new HttpError(400, 'Only draft or rejected notices can be submitted');
  }
  const missing = noticeLanguages.filter((language) => !notice.translations[language]);
  if (missing.length > 0) {
    throw new HttpError(400, `Add these translations before submitting: ${missing.join(', ')}`);
  }
  return notices.update(id, { status: 'pending', submittedAt: new Date() });
}

export async function reviewNotice(id, status, adminId) {
  const notice = await notices.findById(id);
  if (!notice) throw new HttpError(404, 'Notice not found');
  if (notice.status !== 'pending') {
    throw new HttpError(400, 'Only pending notices can be reviewed');
  }
  return notices.update(id, {
    status,
    approvedById: status === 'approved' ? adminId : null,
    approvedAt: status === 'approved' ? new Date() : null,
  });
}
