import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AssignTaskInput } from '@project-tracker/shared/validators';
import type { SafeTaskAssignee } from '@project-tracker/shared/types';
import { assignTask } from '@/services/tasks';
import { dashboardQueryKey } from '@/features/dashboard/hooks/useDashboard';
import { projectQueryKey } from '@/features/projects/hooks/queryKeys';
import { tasksBaseQueryKey } from './queryKeys';
import { restoreTaskCache, updateTaskInCache } from './taskCacheUtils';

interface AssignTaskVariables {
  projectId: string;
  taskId: string;
  input: AssignTaskInput;
  assigneePreview?: SafeTaskAssignee | null;
}

export function useAssignTask() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Task assignee updated successfully',
      errorMessage: 'Failed to assign task',
    },
    mutationFn: ({ projectId, taskId, input }: AssignTaskVariables) =>
      assignTask(projectId, taskId, input),
    onMutate: async ({ projectId, taskId, input, assigneePreview }) => {
      await queryClient.cancelQueries({ queryKey: tasksBaseQueryKey(projectId) });

      const cacheContext = updateTaskInCache(queryClient, projectId, taskId, {
        assignedTo: input.assignedToId ? (assigneePreview ?? null) : null,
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
