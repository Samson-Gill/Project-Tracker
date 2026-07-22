import type { UserRole } from '@prisma/client';
import type { PaginatedResponse, SafeTask } from '@project-tracker/shared/types';
import type {
  AssignTaskInput,
  CreateTaskInput,
  ListTasksQueryInput,
  UpdateTaskInput,
  UpdateTaskStatusInput,
} from '@project-tracker/shared/validators';
import { ForbiddenError, NotFoundError } from '../errors';
import { projectRepository, taskRepository, userRepository } from '../repositories';
import type { ProjectWithRelations } from '../utils/projectMapper';
import { toSafeTask } from '../utils/taskMapper';

export class TaskService {
  constructor(
    private readonly tasks = taskRepository,
    private readonly projects = projectRepository,
    private readonly users = userRepository,
  ) {}

  async listTasks(
    projectId: string,
    query: ListTasksQueryInput,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<PaginatedResponse<SafeTask>> {
    const project = await this.findProjectOrThrow(projectId);
    this.assertCanViewProject(project, requesterId, requesterRole);

    const filterOptions = {
      projectId,
      status: query.status,
      priority: query.priority,
      assignedToId: query.assignedToId,
      unassigned: query.unassigned,
      overdue: query.overdue,
      dueDateFrom: query.dueDateFrom,
      dueDateTo: query.dueDateTo,
      search: query.search,
    };

    const [items, total] = await Promise.all([
      this.tasks.findMany({ ...query, ...filterOptions }),
      this.tasks.count(filterOptions),
    ]);

    return {
      items: items.map(toSafeTask),
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit) || 1,
    };
  }

  async getTaskById(
    projectId: string,
    taskId: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<SafeTask> {
    const project = await this.findProjectOrThrow(projectId);
    this.assertCanViewProject(project, requesterId, requesterRole);

    const task = await this.findTaskInProjectOrThrow(taskId, projectId);

    return toSafeTask(task);
  }

  async createTask(
    projectId: string,
    input: CreateTaskInput,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<SafeTask> {
    const project = await this.findProjectOrThrow(projectId);
    this.assertCanManageTasks(project, requesterId, requesterRole);

    if (input.assignedToId) {
      await this.assertAssigneeIsProjectMember(projectId, input.assignedToId);
    }

    const task = await this.tasks.create({
      title: input.title,
      description: input.description,
      priority: input.priority,
      status: input.status,
      dueDate: this.parseDate(input.dueDate),
      assignedToId: input.assignedToId,
      projectId,
    });

    return toSafeTask(task);
  }

  async updateTask(
    projectId: string,
    taskId: string,
    input: UpdateTaskInput,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<SafeTask> {
    const project = await this.findProjectOrThrow(projectId);
    this.assertCanManageTasks(project, requesterId, requesterRole);

    await this.findTaskInProjectOrThrow(taskId, projectId);

    if (input.assignedToId) {
      await this.assertAssigneeIsProjectMember(projectId, input.assignedToId);
    }

    const updatedTask = await this.tasks.update(taskId, {
      ...(input.title !== undefined && { title: input.title }),
      ...(input.description !== undefined && { description: input.description }),
      ...(input.priority !== undefined && { priority: input.priority }),
      ...(input.status !== undefined && { status: input.status }),
      ...(input.dueDate !== undefined && { dueDate: this.parseDate(input.dueDate) }),
      ...(input.assignedToId !== undefined && {
        assignedTo: input.assignedToId
          ? { connect: { id: input.assignedToId } }
          : { disconnect: true },
      }),
    });

    return toSafeTask(updatedTask);
  }

  async changeStatus(
    projectId: string,
    taskId: string,
    input: UpdateTaskStatusInput,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<SafeTask> {
    const project = await this.findProjectOrThrow(projectId);
    this.assertCanManageTasks(project, requesterId, requesterRole);

    await this.findTaskInProjectOrThrow(taskId, projectId);

    const updatedTask = await this.tasks.update(taskId, { status: input.status });

    return toSafeTask(updatedTask);
  }

  async assignTask(
    projectId: string,
    taskId: string,
    input: AssignTaskInput,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<SafeTask> {
    const project = await this.findProjectOrThrow(projectId);
    this.assertCanManageTasks(project, requesterId, requesterRole);

    await this.findTaskInProjectOrThrow(taskId, projectId);

    if (input.assignedToId) {
      await this.assertAssigneeIsProjectMember(projectId, input.assignedToId);
    }

    const updatedTask = await this.tasks.update(taskId, {
      assignedTo: input.assignedToId
        ? { connect: { id: input.assignedToId } }
        : { disconnect: true },
    });

    return toSafeTask(updatedTask);
  }

  async deleteTask(
    projectId: string,
    taskId: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<void> {
    const project = await this.findProjectOrThrow(projectId);
    this.assertCanManageTasks(project, requesterId, requesterRole);

    await this.findTaskInProjectOrThrow(taskId, projectId);

    await this.tasks.delete(taskId);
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

  private async assertAssigneeIsProjectMember(projectId: string, userId: string): Promise<void> {
    const user = await this.users.findById(userId);

    if (!user || !user.isActive) {
      throw new NotFoundError('Assignee not found');
    }

    const isMember = await this.projects.isMember(projectId, userId);

    if (!isMember) {
      throw new NotFoundError('Assignee must be a project member');
    }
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

  private assertCanManageTasks(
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

  private parseDate(value?: string | null): Date | null {
    if (value === undefined || value === null) {
      return value ?? null;
    }

    return new Date(value);
  }
}

export const taskService = new TaskService();
