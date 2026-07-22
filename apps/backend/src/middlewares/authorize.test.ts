import type { Request, Response, NextFunction } from 'express';
import { authorize } from './authorize';
import { ForbiddenError, UnauthorizedError } from '../errors';

function createMockResponse(): Response {
  return {} as Response;
}

describe('authorize middleware', () => {
  it('allows users with permitted roles', () => {
    const req = {
      user: {
        id: 'user-id',
        email: 'admin@example.com',
        role: 'ADMIN',
      },
    } as Request;
    const next = jest.fn();

    authorize('ADMIN')(req, createMockResponse(), next as NextFunction);

    expect(next).toHaveBeenCalledWith();
  });

  it('rejects users without permitted roles', () => {
    const req = {
      user: {
        id: 'user-id',
        email: 'member@example.com',
        role: 'MEMBER',
      },
    } as Request;
    const next = jest.fn();

    authorize('ADMIN')(req, createMockResponse(), next as NextFunction);

    expect(next).toHaveBeenCalledWith(expect.any(ForbiddenError));
  });

  it('rejects unauthenticated requests', () => {
    const req = {} as Request;
    const next = jest.fn();

    authorize('ADMIN')(req, createMockResponse(), next as NextFunction);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });
});
