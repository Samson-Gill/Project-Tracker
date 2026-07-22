import type { UserRole } from '@prisma/client';
import type { PaginatedResponse, SafeComment } from '@project-tracker/shared/types';
import type { CreateCommentInput, ListCommentsQueryInput } from '@project-tracker/shared/validators';
import { ForbiddenError, NotFoundError } from '../errors';
import { commentRepository, projectRepository, taskRepository } from '../repositories';
import type { ProjectWithRelations } from '../utils/projectMapper';
import { toSafeComment } from '../utils/commentMapper';

export class CommentService {
  constructor(
    private readonly comments = commentRepository,
    private readonly tasks = taskRepository,
    private readonly projects = projectRepository,
  ) {}

  async listComments(
    projectId: string,
    taskId: string,
    query: ListCommentsQueryInput,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<PaginatedResponse<SafeComment>> {
    const project = await this.findProjectOrThrow(projectId);
    this.assertCanViewProject(project, requesterId, requesterRole);
    await this.findTaskInProjectOrThrow(taskId, projectId);

    const filterOptions = { taskId, search: query.search };

    const [items, total] = await Promise.all([
      this.comments.findMany({ ...query, ...filterOptions }),
      this.comments.count(filterOptions),
    ]);

    return {
      items: items.map(toSafeComment),
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit) || 1,
    };
  }

  async createComment(
    projectId: string,
    taskId: string,
    input: CreateCommentInput,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<SafeComment> {
    const project = await this.findProjectOrThrow(projectId);
    this.assertCanViewProject(project, requesterId, requesterRole);
    await this.findTaskInProjectOrThrow(taskId, projectId);

    const comment = await this.comments.create({
      message: input.message,
      userId: requesterId,
      taskId,
    });

    return toSafeComment(comment);
  }

  async deleteComment(
    projectId: string,
    taskId: string,
    commentId: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<void> {
    const project = await this.findProjectOrThrow(projectId);
    this.assertCanViewProject(project, requesterId, requesterRole);
    await this.findTaskInProjectOrThrow(taskId, projectId);

    const comment = await this.comments.findByIdAndTaskId(commentId, taskId);

    if (!comment) {
      throw new NotFoundError('Comment not found');
    }

    this.assertCanDeleteComment(comment.userId, requesterId, requesterRole);

    await this.comments.delete(commentId);
  }

  private async findProjectOrThrow(id: string): Promise<ProjectWithRelations> {
    const project = await this.projects.findById(id);

    if (!project) {
      throw new NotFoundError('Project not found');
    }

    return project;
  }

  private async findTaskInProjectOrThrow(taskId: string, projectId: string) {
    const task = await this.tasks.findByIdAndProjectId(taskId, projectId);

    if (!task) {
      throw new NotFoundError('Task not found');
    }

    return task;
  }

  private assertCanViewProject(
    project: { createdById: string; members: { userId: string }[] },
    requesterId: string,
    requesterRole: UserRole,
  ): void {
    if (requesterRole === 'ADMIN' || project.createdById === requesterId) {
      return;
    }

    const isMember = project.members.some((member) => member.userId === requesterId);

    if (!isMember) {
      throw new ForbiddenError('Insufficient permissions');
    }
  }

  private assertCanDeleteComment(
    authorId: string,
    requesterId: string,
    requesterRole: UserRole,
  ): void {
    if (requesterRole === 'ADMIN' || authorId === requesterId) {
      return;
    }

    throw new ForbiddenError('Insufficient permissions');
  }
}

export const commentService = new CommentService();
