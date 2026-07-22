import { useInfiniteQuery } from '@tanstack/react-query';
import type { ListCommentsQueryInput } from '@project-tracker/shared/validators';
import { fetchComments } from '@/services/comments';

type InfiniteCommentsParams = Omit<ListCommentsQueryInput, 'page'>;

export function useInfiniteComments(
  projectId: string,
  taskId: string,
  params: InfiniteCommentsParams,
  enabled = true,
) {
  return useInfiniteQuery({
    queryKey: ['projects', projectId, 'tasks', taskId, 'comments', 'infinite', params] as const,
    queryFn: ({ pageParam }) =>
      fetchComments(projectId, taskId, { ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    enabled: Boolean(projectId) && Boolean(taskId) && enabled,
  });
}
