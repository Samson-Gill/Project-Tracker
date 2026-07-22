import type { User } from '@prisma/client';
import type { RegisterInput, LoginInput } from '@project-tracker/shared/validators';
import type { AuthResponse, SafeUser } from '@project-tracker/shared/types';
import { env } from '../config';
import {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
} from '../errors';
import { refreshTokenRepository, userRepository } from '../repositories';
import { signAccessToken } from '../utils/jwt';
import { comparePassword, hashPassword } from '../utils/password';
import { parseDurationToMs } from '../utils/parseDuration';
import { generateOpaqueToken, hashToken } from '../utils/tokenHash';
import { toSafeUser } from '../utils/userMapper';

export interface AuthSession {
  response: AuthResponse;
  refreshToken: string;
  refreshTokenMaxAgeMs: number;
}

export class AuthService {
  constructor(
    private readonly users = userRepository,
    private readonly refreshTokens = refreshTokenRepository,
  ) {}

  async register(input: RegisterInput): Promise<AuthSession> {
    const email = input.email.toLowerCase();
    const existingUser = await this.users.findByEmail(email);

    if (existingUser) {
      throw new ConflictError('Email is already registered');
    }

    const hashedPassword = await hashPassword(input.password);
    const user = await this.users.create({
      firstName: input.firstName,
      lastName: input.lastName,
      email,
      password: hashedPassword,
    });

    return this.createAuthSession(user);
  }

  async login(input: LoginInput): Promise<AuthSession> {
    const email = input.email.toLowerCase();
    const user = await this.users.findByEmail(email);

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('Account is deactivated');
    }

    const passwordMatches = await comparePassword(input.password, user.password);

    if (!passwordMatches) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return this.createAuthSession(user);
  }

  async logout(refreshToken?: string): Promise<void> {
    if (!refreshToken) {
      return;
    }

    const tokenHash = hashToken(refreshToken);
    const storedToken = await this.refreshTokens.findValidByHash(tokenHash);

    if (storedToken) {
      await this.refreshTokens.revokeById(storedToken.id);
    }
  }

  async getProfile(userId: string): Promise<SafeUser> {
    const user = await this.users.findById(userId);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('Account is deactivated');
    }

    return toSafeUser(user);
  }

  async refreshSession(refreshToken: string): Promise<AuthSession> {
    const tokenHash = hashToken(refreshToken);
    const storedToken = await this.refreshTokens.findValidByHash(tokenHash);

    if (!storedToken) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const user = await this.users.findById(storedToken.userId);

    if (!user || !user.isActive) {
      await this.refreshTokens.revokeById(storedToken.id);
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    await this.refreshTokens.revokeById(storedToken.id);

    return this.createAuthSession(user);
  }

  private async createAuthSession(user: User): Promise<AuthSession> {
    const accessToken = signAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateOpaqueToken();
    const refreshTokenMaxAgeMs = parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN);
    const expiresAt = new Date(Date.now() + refreshTokenMaxAgeMs);

    await this.refreshTokens.create({
      tokenHash: hashToken(refreshToken),
      userId: user.id,
      expiresAt,
    });

    return {
      response: {
        user: toSafeUser(user),
        accessToken,
      },
      refreshToken,
      refreshTokenMaxAgeMs,
    };
  }
}

export const authService = new AuthService();
