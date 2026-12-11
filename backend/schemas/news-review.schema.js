import { z } from 'zod';

export const newsReviewQuerySchema = z.object({
  source: z.string().trim().min(1).max(160).optional(),
  hazard: z.string().trim().min(1).max(100).optional(),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
});

export const createNewsReviewSchema = z.object({
  source: z.string().trim().min(1).max(160),
  sourceUrl: z.string().url().refine((url) => ['http:', 'https:'].includes(new URL(url).protocol), {
    message: 'Source URL must use HTTP or HTTPS',
  }),
  title: z.string().trim().min(1).max(300),
  summary: z.string().trim().max(5000).optional(),
  hazard: z.string().trim().min(1).max(100),
  areas: z.array(z.string().trim().min(1).max(160)).min(1).max(100),
  publishedAt: z.iso.datetime().optional(),
});

export const reviewNewsSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});
