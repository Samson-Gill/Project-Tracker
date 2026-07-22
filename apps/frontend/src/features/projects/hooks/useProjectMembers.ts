import { useQuery } from '@tanstack/react-query';
import { fetchProjectMembers } from '@/services/projects';
import { projectMembersQueryKey } from './queryKeys';

export function useProjectMembers(projectId: string) {
  return useQuery({
    queryKey: projectMembersQueryKey(projectId),
    queryFn: () => fetchProjectMembers(projectId),
    enabled: Boolean(projectId),
  });
}
