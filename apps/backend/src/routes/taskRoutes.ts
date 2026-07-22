import { Router } from 'express';
import {
  assignTaskSchema,
  createTaskSchema,
  idParamSchema,
  listTasksQuerySchema,
  taskParamSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} from '@project-tracker/shared/validators';
import {
  assignTask,
  changeTaskStatus,
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
} from '../controllers/taskController';
import { authenticate, validate } from '../middlewares';
import commentRoutes from './commentRoutes';

const router = Router({ mergeParams: true });

router.get(
  '/',
  authenticate,
  validate(idParamSchema, 'params'),
  validate(listTasksQuerySchema, 'query'),
  listTasks,
);
router.post('/', authenticate, validate(idParamSchema, 'params'), validate(createTaskSchema), createTask);
router.get('/:taskId', authenticate, validate(taskParamSchema, 'params'), getTask);
router.put(
  '/:taskId',
  authenticate,
  validate(taskParamSchema, 'params'),
  validate(updateTaskSchema),
  updateTask,
);
router.patch(
  '/:taskId/status',
  authenticate,
  validate(taskParamSchema, 'params'),
  validate(updateTaskStatusSchema),
  changeTaskStatus,
);
router.patch(
  '/:taskId/assign',
  authenticate,
  validate(taskParamSchema, 'params'),
  validate(assignTaskSchema),
  assignTask,
);
router.delete('/:taskId', authenticate, validate(taskParamSchema, 'params'), deleteTask);
router.use('/:taskId/comments', commentRoutes);

export default router;
