import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UpdateTaskInput } from '@project-tracker/shared/validators';
import type { SafeTask, SafeTaskAssignee } from '@project-tracker/shared/types';
import { updateTask } from '@/services/tasks';
import { dashboardQueryKey } from '@/features/dashboard/hooks/useDashboard';
import { projectQueryKey } from '@/features/projects/hooks/queryKeys';
import { tasksBaseQueryKey } from './queryKeys';
import { restoreTaskCache, updateTaskInCache } from './taskCacheUtils';

interface UpdateTaskVariables {
  projectId: string;
  taskId: string;
  input: UpdateTaskInput;
  assigneePreview?: SafeTaskAssignee | null;
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Task updated successfully',
      errorMessage: 'Failed to update task',
    },
    mutationFn: ({ projectId, taskId, input }: UpdateTaskVariables) =>
      updateTask(projectId, taskId, input),
    onMutate: async ({ projectId, taskId, input, assigneePreview }) => {
      await queryClient.cancelQueries({ queryKey: tasksBaseQueryKey(projectId) });

      const { assignedToId, ...rest } = input;
      const updates: Partial<SafeTask> = { ...rest };

      if (assignedToId !== undefined) {
        updates.assignedTo = assignedToId ? (assigneePreview ?? null) : null;
      }

      const cacheContext = updateTaskInCache(queryClient, projectId, taskId, updates);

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
