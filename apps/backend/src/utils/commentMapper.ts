import type { User } from '@prisma/client';
import type { SafeComment, SafeCommentAuthor } from '@project-tracker/shared/types';

type CommentAuthor = Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'avatar'>;

export type CommentWithRelations = {
  id: string;
  message: string;
  userId: string;
  taskId: string;
  createdAt: Date;
  updatedAt: Date;
  user: CommentAuthor;
};

function toSafeCommentAuthor(user: CommentAuthor): SafeCommentAuthor {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    avatar: user.avatar,
  };
}

export function toSafeComment(comment: CommentWithRelations): SafeComment {
  return {
    id: comment.id,
    message: comment.message,
    taskId: comment.taskId,
    author: toSafeCommentAuthor(comment.user),
    createdAt: comment.createdAt.toISOString(),
    updatedAt: comment.updatedAt.toISOString(),
  };
}
