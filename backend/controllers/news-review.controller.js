import * as newsReviewService from '../services/news-review.service.js';

export async function list(req, res) {
  const items = await newsReviewService.listNews(res.locals.query);
  res.status(200).json({ items });
}

export async function detail(req, res) {
  const item = await newsReviewService.getNewsItem(req.params.id);
  res.status(200).json({ item });
}

export async function create(req, res) {
  const item = await newsReviewService.addNewsItem(req.body);
  res.status(201).json({ message: 'News item added to review queue', item });
}

export async function review(req, res) {
  const item = await newsReviewService.reviewNewsItem(
    req.params.id,
    req.body.status,
    req.user.id
  );
  res.status(200).json({ message: `News item ${item.status}`, item });
}

export async function draftNotice(req, res) {
  const notice = await newsReviewService.draftNoticeFromNews(req.params.id, req.user.id);
  res.status(201).json({ message: 'Notice draft created from news item', notice });
}
