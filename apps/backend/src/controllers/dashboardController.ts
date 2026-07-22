import type { Request, Response } from 'express';
import { asyncHandler } from '../middlewares/asyncHandler';
import { dashboardService } from '../services';
import { sendSuccess } from '../utils/response';

export const getDashboard = asyncHandler(async (req: Request, res: Response) => {
  const dashboard = await dashboardService.getDashboard(req.user!.id, req.user!.role);

  sendSuccess(res, dashboard);
});
