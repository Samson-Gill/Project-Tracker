import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { PaginatedResponse, SafeProject } from '@project-tracker/shared/types';
import { deleteProject } from '@/services/projects';
import { dashboardQueryKey } from '@/features/dashboard/hooks/useDashboard';
import { projectQueryKey } from './queryKeys';

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Project deleted successfully',
      errorMessage: 'Failed to delete project',
    },
    mutationFn: (id: string) => deleteProject(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['projects'] });

      const previousProject = queryClient.getQueryData<SafeProject>(projectQueryKey(id));
      const previousLists = queryClient.getQueriesData<PaginatedResponse<SafeProject>>({
        queryKey: ['projects', 'list'],
      });

      previousLists.forEach(([queryKey, data]) => {
        if (!data) return;

        queryClient.setQueryData<PaginatedResponse<SafeProject>>(queryKey, {
          ...data,
          items: data.items.filter((project) => project.id !== id),
          total: Math.max(0, data.total - 1),
        });
      });

      queryClient.removeQueries({ queryKey: projectQueryKey(id) });

      return { previousProject, previousLists };
    },
    onError: (_error, id, context) => {
      if (context?.previousProject) {
        queryClient.setQueryData(projectQueryKey(id), context.previousProject);
      }

      context?.previousLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: dashboardQueryKey });
    },
  });
}
