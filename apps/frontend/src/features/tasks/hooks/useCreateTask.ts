import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { PaginatedResponse, SafeTask } from '@project-tracker/shared/types';
import type { CreateTaskInput } from '@project-tracker/shared/validators';
import { TaskPriority, TaskStatus } from '@project-tracker/shared';
import { createTask } from '@/services/tasks';
import { dashboardQueryKey } from '@/features/dashboard/hooks/useDashboard';
import { projectQueryKey } from '@/features/projects/hooks/queryKeys';
import { getTaskListSnapshots } from './taskCacheUtils';
import { tasksBaseQueryKey } from './queryKeys';

interface CreateTaskVariables {
  projectId: string;
  input: CreateTaskInput;
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Task created successfully',
      errorMessage: 'Failed to create task',
    },
    mutationFn: ({ projectId, input }: CreateTaskVariables) => createTask(projectId, input),
    onMutate: async ({ projectId, input }) => {
      await queryClient.cancelQueries({ queryKey: tasksBaseQueryKey(projectId) });

      const previousLists = getTaskListSnapshots(queryClient, projectId);

      const optimisticTask: SafeTask = {
        id: `temp-${Date.now()}`,
        title: input.title,
        description: input.description ?? null,
        priority: input.priority ?? TaskPriority.MEDIUM,
        status: input.status ?? TaskStatus.TODO,
        dueDate: input.dueDate ?? null,
        projectId,
        assignedTo: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      previousLists.forEach(([queryKey, data]) => {
        if (!data) return;

        queryClient.setQueryData<PaginatedResponse<SafeTask>>(queryKey, {
          ...data,
          items: [optimisticTask, ...data.items],
          total: data.total + 1,
        });
      });

      return { previousLists, projectId };
    },
    onError: (_error, _variables, context) => {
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
