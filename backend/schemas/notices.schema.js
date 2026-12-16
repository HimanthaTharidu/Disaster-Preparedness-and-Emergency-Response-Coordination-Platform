import { z } from 'zod';

export const noticeLanguages = ['en', 'si', 'ta'];

const translationsSchema = z.partialRecord(
  z.enum(noticeLanguages),
  z.object({
    title: z.string().trim().min(1).max(200),
    body: z.string().trim().min(1).max(5000),
  }).strict()
).refine((translations) => Object.keys(translations).length > 0, {
  message: 'At least one language translation is required',
});

export const noticeStatuses = ['draft', 'pending', 'approved', 'rejected'];

export const noticeQuerySchema = z.object({
  status: z.enum(noticeStatuses).optional(),
  hazard: z.string().trim().min(1).max(100).optional(),
});

export const createNoticeSchema = z.object({
  hazard: z.string().trim().min(1).max(100),
  severity: z.enum(['advisory', 'warning', 'emergency']),
  areas: z.array(z.string().trim().min(1).max(160)).min(1).max(100),
  translations: translationsSchema,
});

export const updateNoticeSchema = createNoticeSchema.partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });
