import type { CookieOptions, Response } from 'express';
import { env } from '../config';
import { AUTH_COOKIE_PATH } from '../constants/auth';

export function getRefreshTokenCookieOptions(maxAgeMs: number): CookieOptions {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'strict',
    path: AUTH_COOKIE_PATH,
    maxAge: maxAgeMs,
  };
}

export function setRefreshTokenCookie(res: Response, token: string, maxAgeMs: number): void {
  res.cookie(env.REFRESH_TOKEN_COOKIE_NAME, token, getRefreshTokenCookieOptions(maxAgeMs));
}

export function clearRefreshTokenCookie(res: Response): void {
  res.clearCookie(env.REFRESH_TOKEN_COOKIE_NAME, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'strict',
    path: AUTH_COOKIE_PATH,
  });
}
