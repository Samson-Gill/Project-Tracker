import type { Request, Response, NextFunction } from 'express';
import { authenticate } from './authenticate';
import { signAccessToken } from '../utils/jwt';
import { UnauthorizedError } from '../errors';

function createMockResponse(): Response {
  return {} as Response;
}

describe('authenticate middleware', () => {
  it('attaches the user for valid bearer tokens', () => {
    const token = signAccessToken({
      sub: 'user-id',
      email: 'user@example.com',
      role: 'ADMIN',
    });

    const req = {
      headers: {
        authorization: `Bearer ${token}`,
      },
    } as Request;
    const next = jest.fn();

    authenticate(req, createMockResponse(), next as NextFunction);

    expect(req.user).toEqual({
      id: 'user-id',
      email: 'user@example.com',
      role: 'ADMIN',
    });
    expect(next).toHaveBeenCalledWith();
  });

  it('rejects missing authorization headers', () => {
    const req = { headers: {} } as Request;
    const next = jest.fn();

    authenticate(req, createMockResponse(), next as NextFunction);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('rejects invalid bearer tokens', () => {
    const req = {
      headers: {
        authorization: 'Bearer invalid-token',
      },
    } as Request;
    const next = jest.fn();

    authenticate(req, createMockResponse(), next as NextFunction);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });
});
