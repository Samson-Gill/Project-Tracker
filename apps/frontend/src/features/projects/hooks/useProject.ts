import { useQuery } from '@tanstack/react-query';
import { fetchProject } from '@/services/projects';
import { projectQueryKey } from './queryKeys';

export function useProject(id: string) {
  return useQuery({
    queryKey: projectQueryKey(id),
    queryFn: () => fetchProject(id),
    enabled: Boolean(id),
  });
}
