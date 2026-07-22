import type { Request, Response } from 'express';
import type {
  CommentParamInput,
  CreateCommentInput,
  ListCommentsQueryInput,
  TaskParamInput,
} from '@project-tracker/shared/validators';
import { asyncHandler } from '../middlewares/asyncHandler';
import { commentService } from '../services';
import { sendCreated, sendMessage, sendPaginated } from '../utils/response';

export const listComments = asyncHandler(async (req: Request, res: Response) => {
  const { id: projectId, taskId } = req.params as TaskParamInput;
  const query = req.query as unknown as ListCommentsQueryInput;
  const result = await commentService.listComments(
    projectId,
    taskId,
    query,
    req.user!.id,
    req.user!.role,
  );

  sendPaginated(res, result);
});

export const createComment = asyncHandler(async (req: Request, res: Response) => {
  const { id: projectId, taskId } = req.params as TaskParamInput;
  const input = req.body as CreateCommentInput;
  const comment = await commentService.createComment(
    projectId,
    taskId,
    input,
    req.user!.id,
    req.user!.role,
  );

  sendCreated(res, comment);
});

export const deleteComment = asyncHandler(async (req: Request, res: Response) => {
  const { id: projectId, taskId, commentId } = req.params as CommentParamInput;

  await commentService.deleteComment(
    projectId,
    taskId,
    commentId,
    req.user!.id,
    req.user!.role,
  );

  sendMessage(res, 'Comment deleted successfully');
});
