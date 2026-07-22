import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { PaginatedResponse, SafeProject } from '@project-tracker/shared/types';
import type { UpdateProjectInput } from '@project-tracker/shared/validators';
import { updateProject } from '@/services/projects';
import { dashboardQueryKey } from '@/features/dashboard/hooks/useDashboard';
import { projectQueryKey } from './queryKeys';

interface UpdateProjectVariables {
  id: string;
  input: UpdateProjectInput;
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Project updated successfully',
      errorMessage: 'Failed to update project',
    },
    mutationFn: ({ id, input }: UpdateProjectVariables) => updateProject(id, input),
    onMutate: async ({ id, input }) => {
      await queryClient.cancelQueries({ queryKey: ['projects'] });

      const previousProject = queryClient.getQueryData<SafeProject>(projectQueryKey(id));
      const previousLists = queryClient.getQueriesData<PaginatedResponse<SafeProject>>({
        queryKey: ['projects', 'list'],
      });

      const applyUpdate = (project: SafeProject): SafeProject => ({
        ...project,
        ...input,
        updatedAt: new Date().toISOString(),
      });

      if (previousProject) {
        queryClient.setQueryData(projectQueryKey(id), applyUpdate(previousProject));
      }

      previousLists.forEach(([queryKey, data]) => {
        if (!data) return;

        queryClient.setQueryData<PaginatedResponse<SafeProject>>(queryKey, {
          ...data,
          items: data.items.map((project) =>
            project.id === id ? applyUpdate(project) : project,
          ),
        });
      });

      return { previousProject, previousLists };
    },
    onError: (_error, { id }, context) => {
      if (context?.previousProject) {
        queryClient.setQueryData(projectQueryKey(id), context.previousProject);
      }

      context?.previousLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: (_data, _error, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: projectQueryKey(id) });
      queryClient.invalidateQueries({ queryKey: dashboardQueryKey });
    },
  });
}
