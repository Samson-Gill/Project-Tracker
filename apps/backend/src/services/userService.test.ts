import type { User } from '@prisma/client';
import { UserService } from './userService';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../errors';

const baseUser: User = {
  id: '11111111-1111-1111-1111-111111111111',
  firstName: 'Sam',
  lastName: 'Song',
  email: 'sam@example.com',
  password: '$2b$12$hashedpasswordvalue',
  avatar: null,
  role: 'MEMBER',
  isActive: true,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

const adminUser: User = {
  ...baseUser,
  id: '22222222-2222-2222-2222-222222222222',
  email: 'admin@example.com',
  role: 'ADMIN',
};

function createMocks() {
  return {
    users: {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
    refreshTokens: {
      revokeAllForUser: jest.fn(),
    },
  };
}

describe('UserService', () => {
  let mocks: ReturnType<typeof createMocks>;
  let service: UserService;

  beforeEach(() => {
    mocks = createMocks();
    service = new UserService(mocks.users, mocks.refreshTokens);
  });

  it('lists users with pagination for admins', async () => {
    mocks.users.findMany.mockResolvedValue([baseUser]);
    mocks.users.count.mockResolvedValue(1);

    const result = await service.listUsers({ page: 1, limit: 20 });

    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(result.items[0]).not.toHaveProperty('password');
  });

  it('returns a user for admins', async () => {
    mocks.users.findById.mockResolvedValue(baseUser);

    const user = await service.getUserById(baseUser.id, adminUser.id, 'ADMIN');

    expect(user.email).toBe(baseUser.email);
  });

  it('allows users to fetch their own profile', async () => {
    mocks.users.findById.mockResolvedValue(baseUser);

    const user = await service.getUserById(baseUser.id, baseUser.id, 'MEMBER');

    expect(user.id).toBe(baseUser.id);
  });

  it('forbids members from fetching other users', async () => {
    await expect(
      service.getUserById(baseUser.id, '33333333-3333-3333-3333-333333333333', 'MEMBER'),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('throws when user does not exist', async () => {
    mocks.users.findById.mockResolvedValue(null);

    await expect(
      service.getUserById(baseUser.id, adminUser.id, 'ADMIN'),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('updates profile fields for the owner', async () => {
    mocks.users.findById.mockResolvedValue(baseUser);
    mocks.users.update.mockResolvedValue({
      ...baseUser,
      firstName: 'Updated',
      avatar: 'https://example.com/avatar.png',
    });

    const user = await service.updateUser(
      baseUser.id,
      {
        firstName: 'Updated',
        avatar: 'https://example.com/avatar.png',
      },
      baseUser.id,
      'MEMBER',
    );

    expect(user.firstName).toBe('Updated');
    expect(user.avatar).toBe('https://example.com/avatar.png');
  });

  it('forbids members from updating admin-only fields', async () => {
    mocks.users.findById.mockResolvedValue(baseUser);

    await expect(
      service.updateUser(
        baseUser.id,
        { role: 'ADMIN' },
        baseUser.id,
        'MEMBER',
      ),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('requires current password when a member changes password', async () => {
    mocks.users.findById.mockResolvedValue(baseUser);

    await expect(
      service.updateUser(
        baseUser.id,
        { newPassword: 'NewPassword123!' },
        baseUser.id,
        'MEMBER',
      ),
    ).rejects.toBeInstanceOf(BadRequestError);
  });

  it('rejects incorrect current password', async () => {
    mocks.users.findById.mockResolvedValue(baseUser);

    await expect(
      service.updateUser(
        baseUser.id,
        {
          currentPassword: 'WrongPassword123!',
          newPassword: 'NewPassword123!',
        },
        baseUser.id,
        'MEMBER',
      ),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('allows admins to update role and active status', async () => {
    mocks.users.findById.mockResolvedValue(baseUser);
    mocks.users.update.mockResolvedValue({
      ...baseUser,
      role: 'ADMIN',
      isActive: false,
    });

    const user = await service.updateUser(
      baseUser.id,
      { role: 'ADMIN', isActive: false },
      adminUser.id,
      'ADMIN',
    );

    expect(user.role).toBe('ADMIN');
    expect(user.isActive).toBe(false);
    expect(mocks.refreshTokens.revokeAllForUser).toHaveBeenCalledWith(baseUser.id);
  });

  it('rejects duplicate email on update', async () => {
    mocks.users.findById.mockResolvedValue(baseUser);
    mocks.users.findByEmail.mockResolvedValue({
      ...baseUser,
      id: '44444444-4444-4444-4444-444444444444',
      email: 'taken@example.com',
    });

    await expect(
      service.updateUser(
        baseUser.id,
        { email: 'taken@example.com' },
        adminUser.id,
        'ADMIN',
      ),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('soft-deletes users and revokes refresh tokens', async () => {
    mocks.users.findById.mockResolvedValue(baseUser);
    mocks.users.update.mockResolvedValue({ ...baseUser, isActive: false });

    await service.deleteUser(baseUser.id, adminUser.id);

    expect(mocks.users.update).toHaveBeenCalledWith(baseUser.id, { isActive: false });
    expect(mocks.refreshTokens.revokeAllForUser).toHaveBeenCalledWith(baseUser.id);
  });

  it('prevents admins from deleting themselves', async () => {
    await expect(service.deleteUser(adminUser.id, adminUser.id)).rejects.toBeInstanceOf(
      BadRequestError,
    );
  });
});
