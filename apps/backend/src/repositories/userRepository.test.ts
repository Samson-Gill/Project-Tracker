import type { User } from '@prisma/client';
import { prisma } from '../config/database';
import { UserRepository } from './userRepository';

jest.mock('../config/database', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  },
}));

const mockUser = prisma.user as jest.Mocked<typeof prisma.user>;

describe('UserRepository', () => {
  const repository = new UserRepository();

  const baseUser: User = {
    id: '11111111-1111-1111-1111-111111111111',
    firstName: 'Test',
    lastName: 'User',
    email: 'test@example.com',
    password: 'hashed',
    avatar: null,
    role: 'MEMBER',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('finds user by email (lowercase)', async () => {
    mockUser.findUnique.mockResolvedValue(baseUser);

    const user = await repository.findByEmail('Test@Example.com');

    expect(mockUser.findUnique).toHaveBeenCalledWith({
      where: { email: 'test@example.com' },
    });
    expect(user).toEqual(baseUser);
  });

  it('finds user by id', async () => {
    mockUser.findUnique.mockResolvedValue(baseUser);

    const user = await repository.findById(baseUser.id);

    expect(mockUser.findUnique).toHaveBeenCalledWith({ where: { id: baseUser.id } });
    expect(user).toEqual(baseUser);
  });

  it('creates a user', async () => {
    mockUser.create.mockResolvedValue(baseUser);

    const user = await repository.create({
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      password: 'hashed',
    });

    expect(mockUser.create).toHaveBeenCalled();
    expect(user).toEqual(baseUser);
  });

  it('lists users with pagination', async () => {
    mockUser.findMany.mockResolvedValue([baseUser]);

    const users = await repository.findMany({
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });

    expect(mockUser.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 0, take: 10 }),
    );
    expect(users).toEqual([baseUser]);
  });

  it('counts users with search filter', async () => {
    mockUser.count.mockResolvedValue(1);

    const count = await repository.count({ search: 'test' });

    expect(mockUser.count).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: expect.arrayContaining([
            expect.objectContaining({ firstName: expect.any(Object) }),
          ]),
        }),
      }),
    );
    expect(count).toBe(1);
  });

  it('updates a user', async () => {
    const updated = { ...baseUser, firstName: 'Updated' };
    mockUser.update.mockResolvedValue(updated);

    const user = await repository.update(baseUser.id, { firstName: 'Updated' });

    expect(mockUser.update).toHaveBeenCalledWith({
      where: { id: baseUser.id },
      data: { firstName: 'Updated' },
    });
    expect(user.firstName).toBe('Updated');
  });
});
