import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UpdateTaskStatusInput } from '@project-tracker/shared/validators';
import { changeTaskStatus } from '@/services/tasks';
import { dashboardQueryKey } from '@/features/dashboard/hooks/useDashboard';
import { projectQueryKey } from '@/features/projects/hooks/queryKeys';
import { tasksBaseQueryKey } from './queryKeys';
import { restoreTaskCache, updateTaskInCache } from './taskCacheUtils';

interface ChangeTaskStatusVariables {
  projectId: string;
  taskId: string;
  input: UpdateTaskStatusInput;
}

export function useChangeTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Task status updated successfully',
      errorMessage: 'Failed to update task status',
    },
    mutationFn: ({ projectId, taskId, input }: ChangeTaskStatusVariables) =>
      changeTaskStatus(projectId, taskId, input),
    onMutate: async ({ projectId, taskId, input }) => {
      await queryClient.cancelQueries({ queryKey: tasksBaseQueryKey(projectId) });

      const cacheContext = updateTaskInCache(queryClient, projectId, taskId, {
        status: input.status,
      });

      return cacheContext;
    },
    onError: (_error, { projectId, taskId }, context) => {
      restoreTaskCache(queryClient, projectId, taskId, context);
    },
    onSettled: (_data, _error, { projectId, taskId }) => {
      queryClient.invalidateQueries({ queryKey: tasksBaseQueryKey(projectId) });
      queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'tasks', taskId] });
      queryClient.invalidateQueries({ queryKey: projectQueryKey(projectId) });
      queryClient.invalidateQueries({ queryKey: dashboardQueryKey });
    },
  });
}
