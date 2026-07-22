import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import type { PaginatedResponse, SafeComment } from '@project-tracker/shared/types';
import { commentsBaseQueryKey } from './queryKeys';

export function getCommentListSnapshots(queryClient: QueryClient, projectId: string, taskId: string) {
  return queryClient.getQueriesData<PaginatedResponse<SafeComment>>({
    queryKey: commentsBaseQueryKey(projectId, taskId),
    predicate: (query) => query.queryKey.includes('list'),
  });
}

export function getInfiniteCommentSnapshots(
  queryClient: QueryClient,
  projectId: string,
  taskId: string,
) {
  return queryClient.getQueriesData<InfiniteData<PaginatedResponse<SafeComment>>>({
    queryKey: commentsBaseQueryKey(projectId, taskId),
    predicate: (query) => query.queryKey.includes('infinite'),
  });
}

export function restoreCommentCache(
  queryClient: QueryClient,
  context?: {
    previousLists?: [readonly unknown[], PaginatedResponse<SafeComment> | undefined][];
    previousInfiniteLists?: [
      readonly unknown[],
      InfiniteData<PaginatedResponse<SafeComment>> | undefined,
    ][];
  },
) {
  context?.previousLists?.forEach(([queryKey, data]) => {
    queryClient.setQueryData(queryKey, data);
  });

  context?.previousInfiniteLists?.forEach(([queryKey, data]) => {
    queryClient.setQueryData(queryKey, data);
  });
}
