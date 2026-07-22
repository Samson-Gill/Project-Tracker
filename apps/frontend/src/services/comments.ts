import type { PaginatedResponse, SafeComment } from '@project-tracker/shared/types';
import type { CreateCommentInput, ListCommentsQueryInput } from '@project-tracker/shared/validators';
import { API_VERSION } from '@project-tracker/shared/constants';
import { apiDelete, apiGet, apiPost } from './api';

function commentsBase(projectId: string, taskId: string) {
  return `/api/${API_VERSION}/projects/${projectId}/tasks/${taskId}/comments`;
}

export async function fetchComments(
  projectId: string,
  taskId: string,
  params: ListCommentsQueryInput,
): Promise<PaginatedResponse<SafeComment>> {
  return apiGet<PaginatedResponse<SafeComment>>(commentsBase(projectId, taskId), { params });
}

export async function createComment(
  projectId: string,
  taskId: string,
  input: CreateCommentInput,
): Promise<SafeComment> {
  return apiPost<SafeComment>(commentsBase(projectId, taskId), input);
}

export async function deleteComment(
  projectId: string,
  taskId: string,
  commentId: string,
): Promise<void> {
  return apiDelete(`${commentsBase(projectId, taskId)}/${commentId}`);
}
