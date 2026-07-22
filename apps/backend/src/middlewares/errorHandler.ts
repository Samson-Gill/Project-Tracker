import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { HTTP_STATUS } from '@project-tracker/shared/constants';
import { AppError } from '../errors';
import { logger } from '../utils/logger';
import { sendError } from '../utils/response';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode, err.details);
    return;
  }

  if (err instanceof ZodError) {
    sendError(res, 'Validation failed', HTTP_STATUS.BAD_REQUEST, err.flatten().fieldErrors);
    return;
  }

  logger.error('Unhandled error', { error: err.message, stack: err.stack });

  const message =
    process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message;

  sendError(res, message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
}
