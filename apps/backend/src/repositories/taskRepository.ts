import type { Prisma, TaskPriority, TaskStatus } from '@prisma/client';
import type { ListTasksQueryInput } from '@project-tracker/shared/validators';
import type { TaskWithRelations } from '../utils/taskMapper';
import { BaseRepository } from './baseRepository';

const taskInclude = {
  assignedTo: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      avatar: true,
    },
  },
} satisfies Prisma.TaskInclude;

export type ListTasksOptions = ListTasksQueryInput & {
  projectId: string;
};

export class TaskRepository extends BaseRepository {
  private buildWhereClause(
    options: Pick<
      ListTasksOptions,
      | 'projectId'
      | 'status'
      | 'priority'
      | 'assignedToId'
      | 'unassigned'
      | 'overdue'
      | 'dueDateFrom'
      | 'dueDateTo'
      | 'search'
    >,
  ): Prisma.TaskWhereInput {
    const where: Prisma.TaskWhereInput = {
      projectId: options.projectId,
    };

    if (options.status) {
      where.status = options.status;
    }

    if (options.priority) {
      where.priority = options.priority;
    }

    if (options.unassigned) {
      where.assignedToId = null;
    } else if (options.assignedToId) {
      where.assignedToId = options.assignedToId;
    }

    if (options.overdue) {
      where.dueDate = { lt: new Date() };
      where.status = { not: 'DONE' };
    } else if (options.dueDateFrom || options.dueDateTo) {
      where.dueDate = {
        ...(options.dueDateFrom ? { gte: new Date(options.dueDateFrom) } : {}),
        ...(options.dueDateTo ? { lte: new Date(options.dueDateTo) } : {}),
      };
    }

    if (options.search) {
      where.OR = [
        { title: { contains: options.search, mode: 'insensitive' } },
        { description: { contains: options.search, mode: 'insensitive' } },
      ];
    }

    return where;
  }

  async findById(id: string): Promise<TaskWithRelations | null> {
    return this.db.task.findUnique({
      where: { id },
      include: taskInclude,
    });
  }

  async findByIdAndProjectId(id: string, projectId: string): Promise<TaskWithRelations | null> {
    return this.db.task.findFirst({
      where: { id, projectId },
      include: taskInclude,
    });
  }

  async findMany(options: ListTasksOptions): Promise<TaskWithRelations[]> {
    const skip = (options.page - 1) * options.limit;

    return this.db.task.findMany({
      where: this.buildWhereClause(options),
      skip,
      take: options.limit,
      orderBy: { [options.sortBy]: options.sortOrder },
      include: taskInclude,
    });
  }

  async count(
    options: Pick<
      ListTasksOptions,
      | 'projectId'
      | 'status'
      | 'priority'
      | 'assignedToId'
      | 'unassigned'
      | 'overdue'
      | 'dueDateFrom'
      | 'dueDateTo'
      | 'search'
    >,
  ): Promise<number> {
    return this.db.task.count({
      where: this.buildWhereClause(options),
    });
  }

  async create(data: {
    title: string;
    description?: string | null;
    priority?: TaskPriority;
    status?: TaskStatus;
    dueDate?: Date | null;
    assignedToId?: string | null;
    projectId: string;
  }): Promise<TaskWithRelations> {
    return this.db.task.create({
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority,
        status: data.status,
        dueDate: data.dueDate,
        project: { connect: { id: data.projectId } },
        ...(data.assignedToId
          ? { assignedTo: { connect: { id: data.assignedToId } } }
          : {}),
      },
      include: taskInclude,
    });
  }

  async update(id: string, data: Prisma.TaskUpdateInput): Promise<TaskWithRelations> {
    return this.db.task.update({
      where: { id },
      data,
      include: taskInclude,
    });
  }

  async delete(id: string): Promise<void> {
    await this.db.task.delete({ where: { id } });
  }
}

export const taskRepository = new TaskRepository();
