import * as authService from '../services/auth.service.js';
import {
  REFRESH_COOKIE,
  clearAuthCookies,
  setAuthCookies,
} from '../utils/authCookies.js';

export async function login(req, res) {
  const { email, password } = req.body;
  const tokens = await authService.login(email, password);
  setAuthCookies(res, tokens);
  res.json({ user: tokens.user });
}

export async function register(req, res) {
  const tokens = await authService.register(req.body);
  setAuthCookies(res, tokens);
  res.status(201).json({ user: tokens.user });
}

export async function refresh(req, res) {
  try {
    const tokens = await authService.refresh(req.cookies[REFRESH_COOKIE]);
    setAuthCookies(res, tokens);
    res.json({ user: tokens.user });
  } catch (error) {
    if (error?.status === 401) clearAuthCookies(res);
    throw error;
  }
}

export async function logout(req, res) {
  await authService.logout(req.cookies[REFRESH_COOKIE]);
  clearAuthCookies(res);
  res.status(204).end();
}

export function me(req, res) {
  res.json({ user: authService.toPublicUser(req.user) });
}
