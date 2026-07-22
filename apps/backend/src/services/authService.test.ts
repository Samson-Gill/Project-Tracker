import type { User } from '@prisma/client';
import { AuthService } from './authService';
import { ConflictError, NotFoundError, UnauthorizedError } from '../errors';
import { hashToken } from '../utils/tokenHash';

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

function createMocks() {
  return {
    users: {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
    },
    refreshTokens: {
      create: jest.fn(),
      findValidByHash: jest.fn(),
      revokeById: jest.fn(),
      revokeAllForUser: jest.fn(),
    },
  };
}

describe('AuthService', () => {
  let mocks: ReturnType<typeof createMocks>;
  let service: AuthService;

  beforeEach(() => {
    mocks = createMocks();
    service = new AuthService(mocks.users, mocks.refreshTokens);
  });

  it('registers a new user and returns an auth session', async () => {
    mocks.users.findByEmail.mockResolvedValue(null);
    mocks.users.create.mockResolvedValue(baseUser);
    mocks.refreshTokens.create.mockResolvedValue({ id: 'refresh-id' });

    const session = await service.register({
      firstName: 'Sam',
      lastName: 'Song',
      email: 'Sam@Example.com',
      password: 'Password123!',
    });

    expect(mocks.users.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'sam@example.com',
      }),
    );
    expect(session.response.user.email).toBe('sam@example.com');
    expect(typeof session.response.accessToken).toBe('string');
    expect(session.refreshToken).toHaveLength(64);
  });

  it('rejects duplicate registration emails', async () => {
    mocks.users.findByEmail.mockResolvedValue(baseUser);

    await expect(
      service.register({
        firstName: 'Sam',
        lastName: 'Song',
        email: 'sam@example.com',
        password: 'Password123!',
      }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('rejects invalid login credentials', async () => {
    mocks.users.findByEmail.mockResolvedValue(null);

    await expect(
      service.login({
        email: 'sam@example.com',
        password: 'Password123!',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('rejects deactivated accounts during login', async () => {
    mocks.users.findByEmail.mockResolvedValue({ ...baseUser, isActive: false });

    await expect(
      service.login({
        email: 'sam@example.com',
        password: 'Password123!',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('returns profile for active users', async () => {
    mocks.users.findById.mockResolvedValue(baseUser);

    const profile = await service.getProfile(baseUser.id);

    expect(profile.email).toBe(baseUser.email);
    expect(profile).not.toHaveProperty('password');
  });

  it('throws when profile user does not exist', async () => {
    mocks.users.findById.mockResolvedValue(null);

    await expect(service.getProfile(baseUser.id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('rotates refresh tokens on refresh', async () => {
    const refreshToken = 'a'.repeat(64);
    mocks.refreshTokens.findValidByHash.mockResolvedValue({
      id: 'refresh-id',
      userId: baseUser.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null,
      createdAt: new Date(),
    });
    mocks.users.findById.mockResolvedValue(baseUser);
    mocks.refreshTokens.create.mockResolvedValue({ id: 'new-refresh-id' });

    const session = await service.refreshSession(refreshToken);

    expect(mocks.refreshTokens.revokeById).toHaveBeenCalledWith('refresh-id');
    expect(typeof session.response.accessToken).toBe('string');
    expect(session.refreshToken).not.toBe(refreshToken);
  });

  it('revokes refresh token on logout when provided', async () => {
    const refreshToken = 'b'.repeat(64);
    mocks.refreshTokens.findValidByHash.mockResolvedValue({
      id: 'refresh-id',
      userId: baseUser.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null,
      createdAt: new Date(),
    });

    await service.logout(refreshToken);

    expect(mocks.refreshTokens.revokeById).toHaveBeenCalledWith('refresh-id');
  });
});
