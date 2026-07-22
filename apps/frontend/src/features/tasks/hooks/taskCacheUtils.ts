import type { QueryClient } from '@tanstack/react-query';
import type { PaginatedResponse, SafeTask } from '@project-tracker/shared/types';
import { tasksBaseQueryKey, taskQueryKey } from './queryKeys';

export function applyTaskUpdate(task: SafeTask, updates: Partial<SafeTask>): SafeTask {
  return {
    ...task,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
}

export function getTaskListSnapshots(queryClient: QueryClient, projectId: string) {
  return queryClient.getQueriesData<PaginatedResponse<SafeTask>>({
    queryKey: tasksBaseQueryKey(projectId),
  });
}

export function updateTaskInLists(
  queryClient: QueryClient,
  projectId: string,
  taskId: string,
  updater: (task: SafeTask) => SafeTask,
) {
  getTaskListSnapshots(queryClient, projectId).forEach(([queryKey, data]) => {
    if (!data) return;

    queryClient.setQueryData<PaginatedResponse<SafeTask>>(queryKey, {
      ...data,
      items: data.items.map((task) => (task.id === taskId ? updater(task) : task)),
    });
  });
}

export function updateTaskInCache(
  queryClient: QueryClient,
  projectId: string,
  taskId: string,
  updates: Partial<SafeTask>,
) {
  const previousTask = queryClient.getQueryData<SafeTask>(taskQueryKey(projectId, taskId));

  if (previousTask) {
    queryClient.setQueryData(taskQueryKey(projectId, taskId), applyTaskUpdate(previousTask, updates));
  }

  updateTaskInLists(queryClient, projectId, taskId, (task) => applyTaskUpdate(task, updates));

  return { previousTask, previousLists: getTaskListSnapshots(queryClient, projectId) };
}

export function restoreTaskCache(
  queryClient: QueryClient,
  projectId: string,
  taskId: string,
  context?: {
    previousTask?: SafeTask;
    previousLists?: [readonly unknown[], PaginatedResponse<SafeTask> | undefined][];
  },
) {
  if (context?.previousTask) {
    queryClient.setQueryData(taskQueryKey(projectId, taskId), context.previousTask);
  }

  context?.previousLists?.forEach(([queryKey, data]) => {
    queryClient.setQueryData(queryKey, data);
  });
}
