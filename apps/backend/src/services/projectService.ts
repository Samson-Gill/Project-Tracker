import type { UserRole } from '@prisma/client';
import type { PaginatedResponse, SafeProject, SafeProjectMember } from '@project-tracker/shared/types';
import type {
  AddProjectMemberInput,
  CreateProjectInput,
  ListProjectsQueryInput,
  UpdateProjectInput,
} from '@project-tracker/shared/validators';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../errors';
import { projectRepository, userRepository } from '../repositories';
import { toSafeProject, toSafeProjectMember } from '../utils/projectMapper';

export class ProjectService {
  constructor(
    private readonly projects = projectRepository,
    private readonly users = userRepository,
  ) {}

  async listProjects(
    query: ListProjectsQueryInput,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<PaginatedResponse<SafeProject>> {
    const isAdmin = requesterRole === 'ADMIN';
    const filterOptions = {
      status: query.status,
      search: query.search,
      userId: requesterId,
      isAdmin,
    };

    const [items, total] = await Promise.all([
      this.projects.findMany({ ...query, ...filterOptions }),
      this.projects.count(filterOptions),
    ]);

    return {
      items: items.map((project) => toSafeProject(project)),
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit) || 1,
    };
  }

  async getProjectById(
    id: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<SafeProject> {
    const project = await this.findProjectOrThrow(id);
    this.assertCanViewProject(project, requesterId, requesterRole);

    return toSafeProject(project, true);
  }

  async createProject(
    input: CreateProjectInput,
    requesterId: string,
  ): Promise<SafeProject> {
    if (input.memberIds?.length) {
      await this.assertUsersExist(input.memberIds);
    }

    const project = await this.projects.create({
      name: input.name,
      description: input.description,
      color: input.color,
      status: input.status,
      startDate: this.parseDate(input.startDate),
      endDate: this.parseDate(input.endDate),
      createdById: requesterId,
      memberIds: input.memberIds,
    });

    return toSafeProject(project, true);
  }

  async updateProject(
    id: string,
    input: UpdateProjectInput,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<SafeProject> {
    const project = await this.findProjectOrThrow(id);
    this.assertCanManageProject(project.createdById, requesterId, requesterRole);

    const updatedProject = await this.projects.update(id, {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.description !== undefined && { description: input.description }),
      ...(input.color !== undefined && { color: input.color }),
      ...(input.status !== undefined && { status: input.status }),
      ...(input.startDate !== undefined && { startDate: this.parseDate(input.startDate) }),
      ...(input.endDate !== undefined && { endDate: this.parseDate(input.endDate) }),
    });

    return toSafeProject(updatedProject, true);
  }

  async deleteProject(
    id: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<void> {
    const project = await this.findProjectOrThrow(id);
    this.assertCanManageProject(project.createdById, requesterId, requesterRole);

    await this.projects.delete(id);
  }

  async listMembers(
    projectId: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<SafeProjectMember[]> {
    const project = await this.findProjectOrThrow(projectId);
    this.assertCanViewProject(project, requesterId, requesterRole);

    return project.members.map(toSafeProjectMember);
  }

  async addMember(
    projectId: string,
    input: AddProjectMemberInput,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<SafeProjectMember> {
    const project = await this.findProjectOrThrow(projectId);
    this.assertCanManageProject(project.createdById, requesterId, requesterRole);

    const user = await this.users.findById(input.userId);

    if (!user || !user.isActive) {
      throw new NotFoundError('User not found');
    }

    const isAlreadyMember = await this.projects.isMember(projectId, input.userId);

    if (isAlreadyMember) {
      throw new ConflictError('User is already a project member');
    }

    const updatedProject = await this.projects.addMember(projectId, input.userId);
    const member = updatedProject.members.find((entry) => entry.userId === input.userId);

    if (!member) {
      throw new NotFoundError('Project member not found');
    }

    return toSafeProjectMember(member);
  }

  async removeMember(
    projectId: string,
    userId: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<void> {
    const project = await this.findProjectOrThrow(projectId);
    this.assertCanManageProject(project.createdById, requesterId, requesterRole);

    if (userId === project.createdById) {
      throw new BadRequestError('Cannot remove the project creator from members');
    }

    const isMember = await this.projects.isMember(projectId, userId);

    if (!isMember) {
      throw new NotFoundError('Project member not found');
    }

    await this.projects.removeMember(projectId, userId);
  }

  private async findProjectOrThrow(id: string) {
    const project = await this.projects.findById(id);

    if (!project) {
      throw new NotFoundError('Project not found');
    }

    return project;
  }

  private async assertUsersExist(userIds: string[]): Promise<void> {
    const uniqueIds = [...new Set(userIds)];

    const users = await Promise.all(uniqueIds.map((id) => this.users.findById(id)));
    const missing = users.some((user) => !user || !user.isActive);

    if (missing) {
      throw new NotFoundError('One or more members not found');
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

  private assertCanManageProject(
    createdById: string,
    requesterId: string,
    requesterRole: UserRole,
  ): void {
    if (requesterRole === 'ADMIN' || createdById === requesterId) {
      return;
    }

    throw new ForbiddenError('Insufficient permissions');
  }

  private parseDate(value?: string | null): Date | null {
    if (value === undefined || value === null) {
      return value ?? null;
    }

    return new Date(value);
  }
}

export const projectService = new ProjectService();
