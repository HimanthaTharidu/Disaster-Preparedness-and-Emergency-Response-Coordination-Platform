export const ACCESS_COOKIE = 'dpercp_access';
export const REFRESH_COOKIE = 'dpercp_refresh';

const isProduction = process.env.NODE_ENV === 'production';

const baseOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
};

const refreshMaxAge =
  (Number(process.env.REFRESH_TTL_DAYS) || 7) * 24 * 60 * 60 * 1000;

export function setAuthCookies(res, { accessToken, refreshToken }) {
  res.cookie(ACCESS_COOKIE, accessToken, {
    ...baseOptions,
    path: '/',
  });
  res.cookie(REFRESH_COOKIE, refreshToken, {
    ...baseOptions,
    path: '/auth',
    maxAge: refreshMaxAge,
  });
}

export function clearAuthCookies(res) {
  res.clearCookie(ACCESS_COOKIE, {
    ...baseOptions,
    path: '/',
  });
  res.clearCookie(REFRESH_COOKIE, {
    ...baseOptions,
    path: '/auth',
  });
}
