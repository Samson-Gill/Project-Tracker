import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ValidationError } from '../errors';
import { validate } from './validate';

function createMockResponse(): Response {
  return {} as Response;
}

describe('validate middleware', () => {
  const schema = z.object({
    email: z.string().email(),
  });

  it('parses valid request bodies', () => {
    const req = {
      body: {
        email: 'user@example.com',
      },
    } as Request;
    const next = jest.fn();

    validate(schema)(req, createMockResponse(), next as NextFunction);

    expect(req.body).toEqual({ email: 'user@example.com' });
    expect(next).toHaveBeenCalledWith();
  });

  it('forwards validation errors', () => {
    const req = {
      body: {
        email: 'not-an-email',
      },
    } as Request;
    const next = jest.fn();

    validate(schema)(req, createMockResponse(), next as NextFunction);

    expect(next).toHaveBeenCalledWith(expect.any(ValidationError));
  });
});
