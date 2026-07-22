import type { ListCommentsQueryInput, ListTasksQueryInput } from '@project-tracker/shared/validators';

export const tasksListQueryKey = (projectId: string, params: ListTasksQueryInput) =>
  ['projects', projectId, 'tasks', 'list', params] as const;

export const tasksBaseQueryKey = (projectId: string) =>
  ['projects', projectId, 'tasks'] as const;

export const taskQueryKey = (projectId: string, taskId: string) =>
  ['projects', projectId, 'tasks', taskId] as const;

export const commentsListQueryKey = (
  projectId: string,
  taskId: string,
  params: ListCommentsQueryInput,
) => ['projects', projectId, 'tasks', taskId, 'comments', 'list', params] as const;

export const commentsBaseQueryKey = (projectId: string, taskId: string) =>
  ['projects', projectId, 'tasks', taskId, 'comments'] as const;
