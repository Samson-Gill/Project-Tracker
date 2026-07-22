'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { UserRole } from '@project-tracker/shared';
import type { SafeComment } from '@project-tracker/shared/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, LoadingButton } from '@/components/shared';
import { useProfile } from '@/features/projects/hooks';
import { formatDate } from '@/utils/formatDate';
import { DEFAULT_COMMENTS_PAGE_SIZE } from '../constants';
import { useCreateComment, useDeleteComment, useInfiniteComments } from '../hooks';

interface TaskCommentsProps {
  projectId: string;
  taskId: string;
}

export function TaskComments({ projectId, taskId }: TaskCommentsProps) {
  const { data: profile } = useProfile();
  const [message, setMessage] = useState('');
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);

  const queryParams = {
    limit: DEFAULT_COMMENTS_PAGE_SIZE,
    sortBy: 'createdAt' as const,
    sortOrder: 'asc' as const,
  };

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useInfiniteComments(
    projectId,
    taskId,
    queryParams,
  );
  const createComment = useCreateComment();
  const deleteComment = useDeleteComment();

  const comments = data?.pages.flatMap((page) => page.items) ?? [];
  const total = data?.pages[0]?.total ?? comments.length;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const trimmed = message.trim();
    if (!trimmed || !profile) return;

    try {
      await createComment.mutateAsync({
        projectId,
        taskId,
        input: { message: trimmed },
        authorPreview: {
          id: profile.id,
          firstName: profile.firstName,
          lastName: profile.lastName,
          email: profile.email,
          avatar: profile.avatar,
        },
      });
      setMessage('');
    } catch {
      // Toast is shown by the global mutation handler.
    }
  };

  const handleDelete = async (comment: SafeComment) => {
    setDeletingCommentId(comment.id);

    try {
      await deleteComment.mutateAsync({
        projectId,
        taskId,
        commentId: comment.id,
      });
    } catch {
      // Toast is shown by the global mutation handler.
    } finally {
      setDeletingCommentId(null);
    }
  };

  const canDeleteComment = (comment: SafeComment) => {
    if (!profile) return false;
    const isAdmin = profile.role === UserRole.ADMIN;
    return isAdmin || comment.author.id === profile.id;
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium">Comments ({total})</h3>

      <form onSubmit={handleSubmit} className="space-y-2">
        <Textarea
          placeholder="Add a comment..."
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={3}
          disabled={createComment.isPending}
        />
        <LoadingButton
          type="submit"
          size="sm"
          loading={createComment.isPending}
          loadingText="Posting..."
          disabled={!message.trim()}
        >
          Post Comment
        </LoadingButton>
      </form>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </div>
      ) : comments.length === 0 ? (
        <EmptyState
          title="No comments yet"
          description="Be the first to leave a comment on this task."
          className="border-0 bg-transparent p-4"
        />
      ) : (
        <div className="space-y-3">
          <div className="divide-y rounded-md border">
            {comments.map((comment) => (
              <div key={comment.id} className="flex items-start justify-between gap-3 p-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">
                      {comment.author.firstName} {comment.author.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(comment.createdAt)}</p>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                    {comment.message}
                  </p>
                </div>
                {canDeleteComment(comment) && (
                  <LoadingButton
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(comment)}
                    loading={deletingCommentId === comment.id}
                    className="shrink-0 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete comment</span>
                  </LoadingButton>
                )}
              </div>
            ))}
          </div>

          {hasNextPage && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? 'Loading...' : 'Load more comments'}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
