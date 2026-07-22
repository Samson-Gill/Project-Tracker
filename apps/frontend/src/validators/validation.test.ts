import { describe, expect, it } from 'vitest';
import {
  createProjectSchema,
  createTaskSchema,
  loginSchema,
  registerSchema,
  createCommentSchema,
} from '@project-tracker/shared/validators';

describe('Shared validation schemas', () => {
  describe('registerSchema', () => {
    it('accepts valid registration input', () => {
      const result = registerSchema.safeParse({
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane@example.com',
        password: 'Password123!',
      });
      expect(result.success).toBe(true);
    });

    it('rejects weak passwords', () => {
      const result = registerSchema.safeParse({
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane@example.com',
        password: 'short',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('loginSchema', () => {
    it('requires a valid email', () => {
      const result = loginSchema.safeParse({ email: 'bad', password: 'x' });
      expect(result.success).toBe(false);
    });
  });

  describe('createProjectSchema', () => {
    it('requires a project name', () => {
      const result = createProjectSchema.safeParse({ name: '' });
      expect(result.success).toBe(false);
    });

    it('accepts valid project data', () => {
      const result = createProjectSchema.safeParse({
        name: 'My Project',
        status: 'ACTIVE',
      });
      expect(result.success).toBe(true);
    });
  });

  describe('createTaskSchema', () => {
    it('requires a task title', () => {
      const result = createTaskSchema.safeParse({ title: '' });
      expect(result.success).toBe(false);
    });
  });

  describe('createCommentSchema', () => {
    it('requires a non-empty message', () => {
      const result = createCommentSchema.safeParse({ message: '' });
      expect(result.success).toBe(false);
    });
  });
});
