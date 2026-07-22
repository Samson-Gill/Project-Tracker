import type { PaginatedResponse, SafeTask } from '@project-tracker/shared/types';
import type {
  AssignTaskInput,
  CreateTaskInput,
  ListTasksQueryInput,
  UpdateTaskInput,
  UpdateTaskStatusInput,
} from '@project-tracker/shared/validators';
import { API_VERSION } from '@project-tracker/shared/constants';
import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from './api';

function tasksBase(projectId: string) {
  return `/api/${API_VERSION}/projects/${projectId}/tasks`;
}

export async function fetchTasks(
  projectId: string,
  params: ListTasksQueryInput,
): Promise<PaginatedResponse<SafeTask>> {
  return apiGet<PaginatedResponse<SafeTask>>(tasksBase(projectId), { params });
}

export async function fetchTask(projectId: string, taskId: string): Promise<SafeTask> {
  return apiGet<SafeTask>(`${tasksBase(projectId)}/${taskId}`);
}

export async function createTask(projectId: string, input: CreateTaskInput): Promise<SafeTask> {
  return apiPost<SafeTask>(tasksBase(projectId), input);
}

export async function updateTask(
  projectId: string,
  taskId: string,
  input: UpdateTaskInput,
): Promise<SafeTask> {
  return apiPut<SafeTask>(`${tasksBase(projectId)}/${taskId}`, input);
}

export async function changeTaskStatus(
  projectId: string,
  taskId: string,
  input: UpdateTaskStatusInput,
): Promise<SafeTask> {
  return apiPatch<SafeTask>(`${tasksBase(projectId)}/${taskId}/status`, input);
}

export async function assignTask(
  projectId: string,
  taskId: string,
  input: AssignTaskInput,
): Promise<SafeTask> {
  return apiPatch<SafeTask>(`${tasksBase(projectId)}/${taskId}/assign`, input);
}

export async function deleteTask(projectId: string, taskId: string): Promise<void> {
  return apiDelete(`${tasksBase(projectId)}/${taskId}`);
}
