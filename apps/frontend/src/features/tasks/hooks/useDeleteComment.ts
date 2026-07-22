import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteComment } from '@/services/comments';
import {
  getCommentListSnapshots,
  getInfiniteCommentSnapshots,
  restoreCommentCache,
} from './commentCacheUtils';
import { commentsBaseQueryKey } from './queryKeys';

interface DeleteCommentVariables {
  projectId: string;
  taskId: string;
  commentId: string;
}

export function useDeleteComment() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Comment deleted successfully',
      errorMessage: 'Failed to delete comment',
    },
    mutationFn: ({ projectId, taskId, commentId }: DeleteCommentVariables) =>
      deleteComment(projectId, taskId, commentId),
    onMutate: async ({ projectId, taskId, commentId }) => {
      await queryClient.cancelQueries({ queryKey: commentsBaseQueryKey(projectId, taskId) });

      const previousLists = getCommentListSnapshots(queryClient, projectId, taskId);
      const previousInfiniteLists = getInfiniteCommentSnapshots(queryClient, projectId, taskId);

      previousLists.forEach(([queryKey, data]) => {
        if (!data) return;

        queryClient.setQueryData(queryKey, {
          ...data,
          items: data.items.filter((comment) => comment.id !== commentId),
          total: Math.max(0, data.total - 1),
        });
      });

      previousInfiniteLists.forEach(([queryKey, data]) => {
        if (!data) return;

        queryClient.setQueryData(queryKey, {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            items: page.items.filter((comment) => comment.id !== commentId),
            total: Math.max(0, page.total - 1),
          })),
        });
      });

      return { previousLists, previousInfiniteLists };
    },
    onError: (_error, _variables, context) => {
      restoreCommentCache(queryClient, context);
    },
    onSettled: (_data, _error, { projectId, taskId }) => {
      queryClient.invalidateQueries({ queryKey: commentsBaseQueryKey(projectId, taskId) });
    },
  });
}
