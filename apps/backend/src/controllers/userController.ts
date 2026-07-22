import type { Request, Response } from 'express';
import type { IdParamInput, ListUsersQueryInput, UpdateUserInput } from '@project-tracker/shared/validators';
import { asyncHandler } from '../middlewares/asyncHandler';
import { userService } from '../services';
import { sendMessage, sendPaginated, sendSuccess } from '../utils/response';

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as ListUsersQueryInput;
  const result = await userService.listUsers(query);

  sendPaginated(res, result);
});

export const getUser = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as IdParamInput;
  const user = await userService.getUserById(id, req.user!.id, req.user!.role);

  sendSuccess(res, user);
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as IdParamInput;
  const input = req.body as UpdateUserInput;
  const user = await userService.updateUser(id, input, req.user!.id, req.user!.role);

  sendSuccess(res, user);
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as IdParamInput;

  await userService.deleteUser(id, req.user!.id);

  sendMessage(res, 'User deactivated successfully');
});
