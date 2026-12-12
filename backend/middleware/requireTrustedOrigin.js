
import { HttpError } from '../utils/httpError.js';

export function requireTrustedOrigin(req, res, next) {
  const origin = req.get('origin');

  const allowedOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map(value => value.trim())
    .filter(Boolean);

  if (!origin || !allowedOrigins.includes(origin)) {
    throw new HttpError(403, 'Request origin is not allowed');
  }

  next();
}
