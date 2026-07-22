import { useQuery } from '@tanstack/react-query';
import type { ListProjectsQueryInput } from '@project-tracker/shared/validators';
import { fetchProjects } from '@/services/projects';
import { projectsListQueryKey } from './queryKeys';

export function useProjects(params: ListProjectsQueryInput) {
  return useQuery({
    queryKey: projectsListQueryKey(params),
    queryFn: () => fetchProjects(params),
    placeholderData: (previousData) => previousData,
  });
}
