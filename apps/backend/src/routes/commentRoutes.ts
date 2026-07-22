import { Router } from 'express';
import {
  commentParamSchema,
  createCommentSchema,
  listCommentsQuerySchema,
  taskParamSchema,
} from '@project-tracker/shared/validators';
import { createComment, deleteComment, listComments } from '../controllers/commentController';
import { authenticate, validate } from '../middlewares';

const router = Router({ mergeParams: true });

router.get(
  '/',
  authenticate,
  validate(taskParamSchema, 'params'),
  validate(listCommentsQuerySchema, 'query'),
  listComments,
);
router.post(
  '/',
  authenticate,
  validate(taskParamSchema, 'params'),
  validate(createCommentSchema),
  createComment,
);
router.delete(
  '/:commentId',
  authenticate,
  validate(commentParamSchema, 'params'),
  deleteComment,
);

export default router;
