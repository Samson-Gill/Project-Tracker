import type { UserRole } from '@prisma/client';
import type { PaginatedResponse, SafeUser } from '@project-tracker/shared/types';
import type { ListUsersQueryInput, UpdateUserInput } from '@project-tracker/shared/validators';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../errors';
import { refreshTokenRepository, userRepository } from '../repositories';
import { comparePassword, hashPassword } from '../utils/password';
import { toSafeUser } from '../utils/userMapper';

const ADMIN_ONLY_FIELDS = ['email', 'role', 'isActive'] as const;

export class UserService {
  constructor(
    private readonly users = userRepository,
    private readonly refreshTokens = refreshTokenRepository,
  ) {}

  async listUsers(query: ListUsersQueryInput): Promise<PaginatedResponse<SafeUser>> {
    const filterOptions = {
      search: query.search,
      role: query.role,
      isActive: query.isActive,
    };

    const [items, total] = await Promise.all([
      this.users.findMany(query),
      this.users.count(filterOptions),
    ]);

    return {
      items: items.map(toSafeUser),
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit) || 1,
    };
  }

  async getUserById(
    id: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<SafeUser> {
    this.assertCanAccessUser(id, requesterId, requesterRole);

    const user = await this.users.findById(id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return toSafeUser(user);
  }

  async updateUser(
    id: string,
    input: UpdateUserInput,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<SafeUser> {
    this.assertCanAccessUser(id, requesterId, requesterRole);

    const user = await this.users.findById(id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    const isAdmin = requesterRole === 'ADMIN';
    const isSelf = requesterId === id;

    if (!isAdmin) {
      this.assertSelfUpdateFields(input);
    }

    if (input.newPassword) {
      if (isSelf) {
        if (!input.currentPassword) {
          throw new BadRequestError('Current password is required to change password');
        }

        const passwordMatches = await comparePassword(input.currentPassword, user.password);

        if (!passwordMatches) {
          throw new UnauthorizedError('Current password is incorrect');
        }
      } else if (!isAdmin) {
        throw new ForbiddenError('Insufficient permissions');
      }
    }

    if (input.email && input.email.toLowerCase() !== user.email) {
      const existingUser = await this.users.findByEmail(input.email);

      if (existingUser && existingUser.id !== id) {
        throw new ConflictError('Email is already registered');
      }
    }

    const updatedUser = await this.users.update(id, {
      ...(input.firstName !== undefined && { firstName: input.firstName }),
      ...(input.lastName !== undefined && { lastName: input.lastName }),
      ...(input.email !== undefined && { email: input.email.toLowerCase() }),
      ...(input.avatar !== undefined && { avatar: input.avatar }),
      ...(input.role !== undefined && { role: input.role }),
      ...(input.isActive !== undefined && { isActive: input.isActive }),
      ...(input.newPassword !== undefined && {
        password: await hashPassword(input.newPassword),
      }),
    });

    if (input.newPassword || input.isActive === false) {
      await this.refreshTokens.revokeAllForUser(id);
    }

    return toSafeUser(updatedUser);
  }

  async deleteUser(id: string, requesterId: string): Promise<void> {
    if (requesterId === id) {
      throw new BadRequestError('You cannot delete your own account');
    }

    const user = await this.users.findById(id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (!user.isActive) {
      throw new BadRequestError('User is already deactivated');
    }

    await this.users.update(id, { isActive: false });
    await this.refreshTokens.revokeAllForUser(id);
  }

  private assertCanAccessUser(
    targetId: string,
    requesterId: string,
    requesterRole: UserRole,
  ): void {
    if (requesterRole === 'ADMIN' || requesterId === targetId) {
      return;
    }

    throw new ForbiddenError('Insufficient permissions');
  }

  private assertSelfUpdateFields(input: UpdateUserInput): void {
    for (const field of ADMIN_ONLY_FIELDS) {
      if (input[field] !== undefined) {
        throw new ForbiddenError(`Only administrators can update ${field}`);
      }
    }

    if (input.newPassword && !input.currentPassword) {
      throw new BadRequestError('Current password is required to change password');
    }
  }
}

export const userService = new UserService();
