import type { Prisma, User } from '@prisma/client';
import type { ListUsersQueryInput } from '@project-tracker/shared/validators';
import { BaseRepository } from './baseRepository';

export type ListUsersOptions = ListUsersQueryInput;

export class UserRepository extends BaseRepository {
  private buildWhereClause(
    options: Pick<ListUsersOptions, 'search' | 'role' | 'isActive'>,
  ): Prisma.UserWhereInput {
    const where: Prisma.UserWhereInput = {};

    if (options.role) {
      where.role = options.role;
    }

    if (options.isActive !== undefined) {
      where.isActive = options.isActive;
    }

    if (options.search) {
      where.OR = [
        { firstName: { contains: options.search, mode: 'insensitive' } },
        { lastName: { contains: options.search, mode: 'insensitive' } },
        { email: { contains: options.search, mode: 'insensitive' } },
      ];
    }

    return where;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.db.user.findUnique({ where: { email: email.toLowerCase() } });
  }

  async findById(id: string): Promise<User | null> {
    return this.db.user.findUnique({ where: { id } });
  }

  async create(data: Prisma.UserCreateInput): Promise<User> {
    return this.db.user.create({ data });
  }

  async findMany(options: ListUsersOptions): Promise<User[]> {
    const skip = (options.page - 1) * options.limit;

    return this.db.user.findMany({
      where: this.buildWhereClause(options),
      skip,
      take: options.limit,
      orderBy: { [options.sortBy]: options.sortOrder },
    });
  }

  async count(options: Pick<ListUsersOptions, 'search' | 'role' | 'isActive'>): Promise<number> {
    return this.db.user.count({
      where: this.buildWhereClause(options),
    });
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return this.db.user.update({ where: { id }, data });
  }
}

export const userRepository = new UserRepository();
