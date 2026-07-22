import { Router } from 'express';
import {
  idParamSchema,
  listUsersQuerySchema,
  updateUserSchema,
} from '@project-tracker/shared/validators';
import { deleteUser, getUser, listUsers, updateUser } from '../controllers/userController';
import { authenticate, authorize, validate } from '../middlewares';

const router = Router();

router.get(
  '/',
  authenticate,
  authorize('ADMIN'),
  validate(listUsersQuerySchema, 'query'),
  listUsers,
);
router.get('/:id', authenticate, validate(idParamSchema, 'params'), getUser);
router.put(
  '/:id',
  authenticate,
  validate(idParamSchema, 'params'),
  validate(updateUserSchema),
  updateUser,
);
router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  validate(idParamSchema, 'params'),
  deleteUser,
);

export default router;
