import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { ZodSchema } from 'zod';
import { ValidationError } from '../errors';

type RequestProperty = 'body' | 'query' | 'params';

export function validate<T>(schema: ZodSchema<T>, property: RequestProperty = 'body'): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[property]);

    if (!result.success) {
      next(new ValidationError('Validation failed', result.error.flatten().fieldErrors));
      return;
    }

    req[property] = result.data;
    next();
  };
}
