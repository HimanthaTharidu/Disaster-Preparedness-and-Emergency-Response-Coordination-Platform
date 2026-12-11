import * as newsReview from '../repositories/news-review.repository.js';
import * as noticeRepository from '../repositories/notices.repository.js';
import * as noticesService from './notices.service.js';
import { HttpError } from '../utils/httpError.js';

export function listNews(query) {
  return newsReview.list(query);
}

export async function getNewsItem(id) {
  const item = await newsReview.findById(id);
  if (!item) throw new HttpError(404, 'News item not found');
  return item;
}

export function addNewsItem(data) {
  return newsReview.create({
    ...data,
    ...(data.publishedAt ? { publishedAt: new Date(data.publishedAt) } : {}),
  });
}

export async function reviewNewsItem(id, status, reviewerId) {
  const item = await newsReview.findById(id);
  if (!item) throw new HttpError(404, 'News item not found');
  if (item.status !== 'pending') {
    throw new HttpError(400, 'Only pending news items can be reviewed');
  }
  return newsReview.review(id, status, reviewerId);
}

export async function draftNoticeFromNews(id, userId) {
  const item = await newsReview.findById(id);
  if (!item) throw new HttpError(404, 'News item not found');
  if (item.status === 'rejected') {
    throw new HttpError(400, 'A notice cannot be drafted from rejected news');
  }

  const existingNotice = await noticeRepository.findByNewsReviewId(id);
  if (existingNotice) return existingNotice;

  const body = [
    item.summary?.trim(),
    `Source: ${item.sourceUrl}`,
  ].filter(Boolean).join('\n\n');

  try {
    return await noticesService.createNotice({
      hazard: item.hazard,
      severity: 'warning',
      areas: item.areas,
      translations: { en: { title: item.title, body } },
    }, userId, item.id);
  } catch (error) {
    // A concurrent request may have created the linked draft first.
    if (error.code === 'P2002') {
      const linkedNotice = await noticeRepository.findByNewsReviewId(id);
      if (linkedNotice) return linkedNotice;
    }
    throw error;
  }
}
