import { useQuery } from '@tanstack/react-query';
import type { ListCommentsQueryInput } from '@project-tracker/shared/validators';
import { fetchComments } from '@/services/comments';
import { commentsListQueryKey } from './queryKeys';

export function useComments(
  projectId: string,
  taskId: string,
  params: ListCommentsQueryInput,
  enabled = true,
) {
  return useQuery({
    queryKey: commentsListQueryKey(projectId, taskId, params),
    queryFn: () => fetchComments(projectId, taskId, params),
    enabled: Boolean(projectId) && Boolean(taskId) && enabled,
    placeholderData: (previousData) => previousData,
  });
}
