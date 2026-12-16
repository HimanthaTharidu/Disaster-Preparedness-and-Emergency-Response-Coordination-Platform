import { Router } from 'express';
import { login, register, refresh, logout, me } from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { requireTrustedOrigin } from '../middleware/requireTrustedOrigin.js';
import { loginSchema, registerSchema } from '../schemas/auth.schema.js';

const router = Router();
router.post('/register', requireTrustedOrigin, validate(registerSchema), register);
router.post('/login', requireTrustedOrigin, validate(loginSchema), login);
router.post('/refresh', requireTrustedOrigin, refresh);
router.post('/logout', requireTrustedOrigin, logout);
router.get('/me', requireAuth, me);

export default router;
