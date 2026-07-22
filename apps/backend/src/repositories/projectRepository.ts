import type { Prisma, ProjectStatus } from '@prisma/client';
import type { ListProjectsQueryInput } from '@project-tracker/shared/validators';
import type { ProjectWithRelations } from '../utils/projectMapper';
import { BaseRepository } from './baseRepository';

const projectInclude = {
  members: {
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          avatar: true,
        },
      },
    },
    orderBy: { joinedAt: 'asc' as const },
  },
  tasks: {
    select: { status: true },
  },
} satisfies Prisma.ProjectInclude;

export type ListProjectsOptions = ListProjectsQueryInput & {
  userId: string;
  isAdmin: boolean;
};

export class ProjectRepository extends BaseRepository {
  private buildWhereClause(options: Pick<ListProjectsOptions, 'status' | 'search' | 'userId' | 'isAdmin'>) {
    const where: Prisma.ProjectWhereInput = {};

    if (options.status) {
      where.status = options.status;
    }

    if (options.search) {
      where.OR = [
        { name: { contains: options.search, mode: 'insensitive' } },
        { description: { contains: options.search, mode: 'insensitive' } },
      ];
    }

    if (!options.isAdmin) {
      where.members = { some: { userId: options.userId } };
    }

    return where;
  }

  async findById(id: string): Promise<ProjectWithRelations | null> {
    return this.db.project.findUnique({
      where: { id },
      include: projectInclude,
    });
  }

  async findMany(options: ListProjectsOptions): Promise<ProjectWithRelations[]> {
    const skip = (options.page - 1) * options.limit;

    return this.db.project.findMany({
      where: this.buildWhereClause(options),
      skip,
      take: options.limit,
      orderBy: { [options.sortBy]: options.sortOrder },
      include: projectInclude,
    });
  }

  async count(options: Pick<ListProjectsOptions, 'status' | 'search' | 'userId' | 'isAdmin'>): Promise<number> {
    return this.db.project.count({
      where: this.buildWhereClause(options),
    });
  }

  async create(
    data: {
      name: string;
      description?: string | null;
      color?: string | null;
      status?: ProjectStatus;
      startDate?: Date | null;
      endDate?: Date | null;
      createdById: string;
      memberIds?: string[];
    },
  ): Promise<ProjectWithRelations> {
    const uniqueMemberIds = [...new Set([data.createdById, ...(data.memberIds ?? [])])];

    return this.db.project.create({
      data: {
        name: data.name,
        description: data.description,
        color: data.color,
        status: data.status,
        startDate: data.startDate,
        endDate: data.endDate,
        createdBy: { connect: { id: data.createdById } },
        members: {
          create: uniqueMemberIds.map((userId) => ({ userId })),
        },
      },
      include: projectInclude,
    });
  }

  async update(
    id: string,
    data: Prisma.ProjectUpdateInput,
  ): Promise<ProjectWithRelations> {
    return this.db.project.update({
      where: { id },
      data,
      include: projectInclude,
    });
  }

  async delete(id: string): Promise<void> {
    await this.db.project.delete({ where: { id } });
  }

  async isMember(projectId: string, userId: string): Promise<boolean> {
    const membership = await this.db.projectMember.findUnique({
      where: {
        projectId_userId: { projectId, userId },
      },
    });

    return membership !== null;
  }

  async addMember(projectId: string, userId: string): Promise<ProjectWithRelations> {
    await this.db.projectMember.create({
      data: { projectId, userId },
    });

    return this.db.project.findUniqueOrThrow({
      where: { id: projectId },
      include: projectInclude,
    });
  }

  async removeMember(projectId: string, userId: string): Promise<ProjectWithRelations> {
    await this.db.projectMember.delete({
      where: {
        projectId_userId: { projectId, userId },
      },
    });

    return this.db.project.findUniqueOrThrow({
      where: { id: projectId },
      include: projectInclude,
    });
  }
}

export const projectRepository = new ProjectRepository();
