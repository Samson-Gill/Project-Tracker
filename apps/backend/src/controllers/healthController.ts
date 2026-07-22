import type { Request, Response } from 'express';
import { HTTP_STATUS } from '@project-tracker/shared/constants';
import { healthService } from '../services';
import { sendSuccess } from '../utils/response';
import { asyncHandler } from '../middlewares/asyncHandler';

export const getHealth = asyncHandler(async (_req: Request, res: Response) => {
  const health = await healthService.check();
  const statusCode = health.status === 'ok' ? HTTP_STATUS.OK : HTTP_STATUS.SERVICE_UNAVAILABLE;

  sendSuccess(res, health, statusCode);
});
