import { registerSchema, loginSchema } from '@project-tracker/shared/validators';

describe('auth validators', () => {
  it('accepts valid registration input', () => {
    const result = registerSchema.safeParse({
      firstName: 'Sam',
      lastName: 'Song',
      email: 'sam@example.com',
      password: 'Password123!',
    });

    expect(result.success).toBe(true);
  });

  it('rejects weak registration passwords', () => {
    const result = registerSchema.safeParse({
      firstName: 'Sam',
      lastName: 'Song',
      email: 'sam@example.com',
      password: 'password',
    });

    expect(result.success).toBe(false);
  });

  it('accepts valid login input', () => {
    const result = loginSchema.safeParse({
      email: 'sam@example.com',
      password: 'Password123!',
    });

    expect(result.success).toBe(true);
  });
});
