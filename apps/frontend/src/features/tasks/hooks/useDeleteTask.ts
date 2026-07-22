import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { PaginatedResponse, SafeTask } from '@project-tracker/shared/types';
import { deleteTask } from '@/services/tasks';
import { dashboardQueryKey } from '@/features/dashboard/hooks/useDashboard';
import { projectQueryKey } from '@/features/projects/hooks/queryKeys';
import { getTaskListSnapshots } from './taskCacheUtils';
import { taskQueryKey, tasksBaseQueryKey } from './queryKeys';

interface DeleteTaskVariables {
  projectId: string;
  taskId: string;
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Task deleted successfully',
      errorMessage: 'Failed to delete task',
    },
    mutationFn: ({ projectId, taskId }: DeleteTaskVariables) => deleteTask(projectId, taskId),
    onMutate: async ({ projectId, taskId }) => {
      await queryClient.cancelQueries({ queryKey: tasksBaseQueryKey(projectId) });

      const previousTask = queryClient.getQueryData<SafeTask>(taskQueryKey(projectId, taskId));
      const previousLists = getTaskListSnapshots(queryClient, projectId);

      previousLists.forEach(([queryKey, data]) => {
        if (!data) return;

        queryClient.setQueryData<PaginatedResponse<SafeTask>>(queryKey, {
          ...data,
          items: data.items.filter((task) => task.id !== taskId),
          total: Math.max(0, data.total - 1),
        });
      });

      queryClient.removeQueries({ queryKey: taskQueryKey(projectId, taskId) });

      return { previousTask, previousLists, projectId, taskId };
    },
    onError: (_error, { projectId, taskId }, context) => {
      if (context?.previousTask) {
        queryClient.setQueryData(taskQueryKey(projectId, taskId), context.previousTask);
      }

      context?.previousLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: (_data, _error, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: tasksBaseQueryKey(projectId) });
      queryClient.invalidateQueries({ queryKey: projectQueryKey(projectId) });
      queryClient.invalidateQueries({ queryKey: dashboardQueryKey });
    },
  });
}
