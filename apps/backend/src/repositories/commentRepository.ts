import type { Prisma } from '@prisma/client';
import type { ListCommentsQueryInput } from '@project-tracker/shared/validators';
import type { CommentWithRelations } from '../utils/commentMapper';
import { BaseRepository } from './baseRepository';

const commentInclude = {
  user: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      avatar: true,
    },
  },
} satisfies Prisma.CommentInclude;

export type ListCommentsOptions = ListCommentsQueryInput & {
  taskId: string;
};

export class CommentRepository extends BaseRepository {
  private buildWhereClause(
    options: Pick<ListCommentsOptions, 'taskId' | 'search'>,
  ): Prisma.CommentWhereInput {
    const where: Prisma.CommentWhereInput = {
      taskId: options.taskId,
    };

    if (options.search) {
      where.message = { contains: options.search, mode: 'insensitive' };
    }

    return where;
  }

  async findByIdAndTaskId(id: string, taskId: string): Promise<CommentWithRelations | null> {
    return this.db.comment.findFirst({
      where: { id, taskId },
      include: commentInclude,
    });
  }

  async findMany(options: ListCommentsOptions): Promise<CommentWithRelations[]> {
    const skip = (options.page - 1) * options.limit;

    return this.db.comment.findMany({
      where: this.buildWhereClause(options),
      skip,
      take: options.limit,
      orderBy: { [options.sortBy]: options.sortOrder },
      include: commentInclude,
    });
  }

  async count(options: Pick<ListCommentsOptions, 'taskId' | 'search'>): Promise<number> {
    return this.db.comment.count({
      where: this.buildWhereClause(options),
    });
  }

  async create(data: { message: string; userId: string; taskId: string }): Promise<CommentWithRelations> {
    return this.db.comment.create({
      data: {
        message: data.message,
        user: { connect: { id: data.userId } },
        task: { connect: { id: data.taskId } },
      },
      include: commentInclude,
    });
  }

  async delete(id: string): Promise<void> {
    await this.db.comment.delete({ where: { id } });
  }
}

export const commentRepository = new CommentRepository();
