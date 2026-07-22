import type { Request, Response } from 'express';
import type {
  AssignTaskInput,
  CreateTaskInput,
  IdParamInput,
  ListTasksQueryInput,
  TaskParamInput,
  UpdateTaskInput,
  UpdateTaskStatusInput,
} from '@project-tracker/shared/validators';
import { asyncHandler } from '../middlewares/asyncHandler';
import { taskService } from '../services';
import { sendCreated, sendMessage, sendPaginated, sendSuccess } from '../utils/response';

export const listTasks = asyncHandler(async (req: Request, res: Response) => {
  const { id: projectId } = req.params as IdParamInput;
  const query = req.query as unknown as ListTasksQueryInput;
  const result = await taskService.listTasks(projectId, query, req.user!.id, req.user!.role);

  sendPaginated(res, result);
});

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const { id: projectId } = req.params as IdParamInput;
  const input = req.body as CreateTaskInput;
  const task = await taskService.createTask(projectId, input, req.user!.id, req.user!.role);

  sendCreated(res, task);
});

export const getTask = asyncHandler(async (req: Request, res: Response) => {
  const { id: projectId, taskId } = req.params as TaskParamInput;
  const task = await taskService.getTaskById(projectId, taskId, req.user!.id, req.user!.role);

  sendSuccess(res, task);
});

export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const { id: projectId, taskId } = req.params as TaskParamInput;
  const input = req.body as UpdateTaskInput;
  const task = await taskService.updateTask(
    projectId,
    taskId,
    input,
    req.user!.id,
    req.user!.role,
  );

  sendSuccess(res, task);
});

export const changeTaskStatus = asyncHandler(async (req: Request, res: Response) => {
  const { id: projectId, taskId } = req.params as TaskParamInput;
  const input = req.body as UpdateTaskStatusInput;
  const task = await taskService.changeStatus(
    projectId,
    taskId,
    input,
    req.user!.id,
    req.user!.role,
  );

  sendSuccess(res, task);
});

export const assignTask = asyncHandler(async (req: Request, res: Response) => {
  const { id: projectId, taskId } = req.params as TaskParamInput;
  const input = req.body as AssignTaskInput;
  const task = await taskService.assignTask(
    projectId,
    taskId,
    input,
    req.user!.id,
    req.user!.role,
  );

  sendSuccess(res, task);
});

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  const { id: projectId, taskId } = req.params as TaskParamInput;

  await taskService.deleteTask(projectId, taskId, req.user!.id, req.user!.role);

  sendMessage(res, 'Task deleted successfully');
});
