import { HttpError } from '../utils/httpError.js';

export function requireTrustedOrigin(req, res, next) {
  const origin = req.get('origin');

  if (!origin || !process.env.CORS_ORIGIN || origin !== process.env.CORS_ORIGIN) {
    throw new HttpError(403, 'Request origin is not allowed');
  }

  next();
}
