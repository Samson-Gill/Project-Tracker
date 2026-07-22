import type { Request, Response } from 'express';
import { UnauthorizedError } from '../errors';
import { env } from '../config';
import { authService } from '../services';
import { clearRefreshTokenCookie, setRefreshTokenCookie } from '../utils/cookies';
import { sendCreated, sendMessage, sendSuccess } from '../utils/response';
import { asyncHandler } from '../middlewares/asyncHandler';
import type { LoginInput, RegisterInput } from '@project-tracker/shared/validators';

function sendAuthResponse(
  res: Response,
  session: Awaited<ReturnType<typeof authService.login>>,
): void {
  setRefreshTokenCookie(res, session.refreshToken, session.refreshTokenMaxAgeMs);
  sendSuccess(res, session.response);
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as RegisterInput;
  const session = await authService.register(input);

  setRefreshTokenCookie(res, session.refreshToken, session.refreshTokenMaxAgeMs);
  sendCreated(res, session.response);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as LoginInput;
  const session = await authService.login(input);
  sendAuthResponse(res, session);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.[env.REFRESH_TOKEN_COOKIE_NAME] as string | undefined;

  await authService.logout(refreshToken);
  clearRefreshTokenCookie(res);

  sendMessage(res, 'Logged out successfully');
});

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const profile = await authService.getProfile(req.user!.id);
  sendSuccess(res, profile);
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.[env.REFRESH_TOKEN_COOKIE_NAME] as string | undefined;

  if (!token) {
    clearRefreshTokenCookie(res);
    throw new UnauthorizedError('Refresh token is required');
  }

  const session = await authService.refreshSession(token);
  sendAuthResponse(res, session);
});
