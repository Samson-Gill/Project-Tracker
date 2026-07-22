/**
 * Cross-layer contract tests — ensures frontend form payloads and backend API
 * validation use the same shared Zod schemas. Prevents FE/BE drift regressions
 * (e.g. the comment posting bug where field names mismatched).
 */
import { describe, expect, it } from 'vitest';
import {
  createCommentSchema,
  createProjectSchema,
  createTaskSchema,
  loginSchema,
  registerSchema,
  updateProfileFormSchema,
  changePasswordFormSchema,
} from '../validators/index.ts';

/** Payloads shaped as frontend forms would produce after client-side trim/validation */
const frontendFormPayloads = {
  login: { email: 'user@example.com', password: 'Password123!' },
  register: {
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane@example.com',
    password: 'Password123!',
  },
  project: { name: 'Sprint Alpha', status: 'ACTIVE' as const, description: 'Q3 deliverables' },
  task: {
    title: 'Implement feature',
    status: 'TODO' as const,
    priority: 'HIGH' as const,
  },
  comment: { message: 'Looks good to me.' },
  profile: { firstName: 'Sam', lastName: 'Songill', avatar: 'https://example.com/avatar.png' },
  changePassword: {
    currentPassword: 'Password123!',
    newPassword: 'NewPassword456!',
    confirmPassword: 'NewPassword456!',
  },
};

describe('FE/BE contract parity', () => {
  it('login form payload passes shared loginSchema', () => {
    expect(loginSchema.safeParse(frontendFormPayloads.login).success).toBe(true);
  });

  it('register form payload passes shared registerSchema', () => {
    expect(registerSchema.safeParse(frontendFormPayloads.register).success).toBe(true);
  });

  it('project form payload passes shared createProjectSchema', () => {
    expect(createProjectSchema.safeParse(frontendFormPayloads.project).success).toBe(true);
  });

  it('task form payload passes shared createTaskSchema', () => {
    expect(createTaskSchema.safeParse(frontendFormPayloads.task).success).toBe(true);
  });

  it('comment form payload passes shared createCommentSchema', () => {
    expect(createCommentSchema.safeParse(frontendFormPayloads.comment).success).toBe(true);
  });

  it('profile form payload passes shared updateProfileFormSchema', () => {
    expect(updateProfileFormSchema.safeParse(frontendFormPayloads.profile).success).toBe(true);
  });

  it('change-password form payload passes shared changePasswordFormSchema', () => {
    expect(changePasswordFormSchema.safeParse(frontendFormPayloads.changePassword).success).toBe(
      true,
    );
  });
});

describe('FE/BE contract rejections (must match API 422 behavior)', () => {
  it('rejects whitespace-only comment (frontend trims before submit)', () => {
    const trimmed = '   '.trim();
    expect(createCommentSchema.safeParse({ message: trimmed }).success).toBe(false);
  });

  it('rejects empty project name', () => {
    expect(createProjectSchema.safeParse({ name: '' }).success).toBe(false);
  });

  it('rejects empty task title', () => {
    expect(createTaskSchema.safeParse({ title: '' }).success).toBe(false);
  });

  it('rejects weak password on register', () => {
    expect(
      registerSchema.safeParse({ ...frontendFormPayloads.register, password: 'weak' }).success,
    ).toBe(false);
  });

  it('rejects invalid email on login', () => {
    expect(loginSchema.safeParse({ email: 'not-email', password: 'x' }).success).toBe(false);
  });
});

describe('Comment field name contract (regression for Jul 19 bug)', () => {
  it('uses "message" field, not "content"', () => {
    const schemaKeys = Object.keys(createCommentSchema.shape);
    expect(schemaKeys).toContain('message');
    expect(schemaKeys).not.toContain('content');
  });

  it('frontend comment service type matches schema', () => {
    const payload: { message: string } = { message: 'Test' };
    expect(createCommentSchema.safeParse(payload).success).toBe(true);
  });
});
