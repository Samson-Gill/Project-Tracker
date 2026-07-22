import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { SafeComment } from '@project-tracker/shared/types';
import type { CreateCommentInput } from '@project-tracker/shared/validators';
import { createComment } from '@/services/comments';
import {
  getCommentListSnapshots,
  getInfiniteCommentSnapshots,
  restoreCommentCache,
} from './commentCacheUtils';
import { commentsBaseQueryKey } from './queryKeys';

interface CreateCommentVariables {
  projectId: string;
  taskId: string;
  input: CreateCommentInput;
  authorPreview: SafeComment['author'];
}

export function useCreateComment() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Comment added successfully',
      errorMessage: 'Failed to add comment',
    },
    mutationFn: ({ projectId, taskId, input }: CreateCommentVariables) =>
      createComment(projectId, taskId, input),
    onMutate: async ({ projectId, taskId, input, authorPreview }) => {
      await queryClient.cancelQueries({ queryKey: commentsBaseQueryKey(projectId, taskId) });

      const previousLists = getCommentListSnapshots(queryClient, projectId, taskId);
      const previousInfiniteLists = getInfiniteCommentSnapshots(queryClient, projectId, taskId);

      const optimisticComment: SafeComment = {
        id: `temp-${Date.now()}`,
        message: input.message,
        taskId,
        author: authorPreview,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      previousLists.forEach(([queryKey, data]) => {
        if (!data) return;

        queryClient.setQueryData(queryKey, {
          ...data,
          items: [...data.items, optimisticComment],
          total: data.total + 1,
        });
      });

      previousInfiniteLists.forEach(([queryKey, data]) => {
        if (!data) return;

        const pages = [...data.pages];
        const lastPageIndex = pages.length - 1;

        if (lastPageIndex >= 0) {
          pages[lastPageIndex] = {
            ...pages[lastPageIndex],
            items: [...pages[lastPageIndex].items, optimisticComment],
            total: pages[lastPageIndex].total + 1,
          };
        }

        queryClient.setQueryData(queryKey, {
          ...data,
          pages,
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
