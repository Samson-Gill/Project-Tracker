import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { PaginatedResponse, SafeProject } from '@project-tracker/shared/types';
import type { CreateProjectInput } from '@project-tracker/shared/validators';
import { createProject } from '@/services/projects';
import { dashboardQueryKey } from '@/features/dashboard/hooks/useDashboard';

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Project created successfully',
      errorMessage: 'Failed to create project',
    },
    mutationFn: (input: CreateProjectInput) => createProject(input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: ['projects', 'list'] });

      const previousQueries = queryClient.getQueriesData<PaginatedResponse<SafeProject>>({
        queryKey: ['projects', 'list'],
      });

      const optimisticProject: SafeProject = {
        id: `temp-${Date.now()}`,
        name: input.name,
        description: input.description ?? null,
        color: input.color ?? null,
        status: input.status ?? 'ACTIVE',
        startDate: input.startDate ?? null,
        endDate: input.endDate ?? null,
        createdById: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        progress: 0,
        taskCount: 0,
        memberCount: 1,
      };

      previousQueries.forEach(([queryKey, data]) => {
        if (!data) return;

        queryClient.setQueryData<PaginatedResponse<SafeProject>>(queryKey, {
          ...data,
          items: [optimisticProject, ...data.items],
          total: data.total + 1,
        });
      });

      return { previousQueries };
    },
    onError: (_error, _input, context) => {
      context?.previousQueries.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: dashboardQueryKey });
    },
  });
}
