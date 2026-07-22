import type { Response } from 'express';
import type { ApiResponse, PaginatedResponse } from '@project-tracker/shared/types';
import { HTTP_STATUS } from '@project-tracker/shared/constants';

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode: number = HTTP_STATUS.OK,
): void {
  const body: ApiResponse<T> = { success: true, data };
  res.status(statusCode).json(body);
}

export function sendCreated<T>(res: Response, data: T): void {
  sendSuccess(res, data, HTTP_STATUS.CREATED);
}

export function sendMessage(
  res: Response,
  message: string,
  statusCode: number = HTTP_STATUS.OK,
): void {
  const body: ApiResponse = { success: true, message };
  res.status(statusCode).json(body);
}

export function sendPaginated<T>(
  res: Response,
  data: PaginatedResponse<T>,
  statusCode: number = HTTP_STATUS.OK,
): void {
  sendSuccess(res, data, statusCode);
}

export function sendError(
  res: Response,
  message: string,
  statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  details?: Record<string, string[] | string | undefined>,
): void {
  const body: ApiResponse = { success: false, error: message };

  if (details) {
    body.details = details;
  }

  res.status(statusCode).json(body);
}
