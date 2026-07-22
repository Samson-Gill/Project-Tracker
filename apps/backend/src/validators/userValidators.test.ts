import { listUsersQuerySchema, updateUserSchema } from '@project-tracker/shared/validators';

describe('user validators', () => {
  it('accepts valid profile updates', () => {
    const result = updateUserSchema.safeParse({
      firstName: 'Sam',
      lastName: 'Song',
      avatar: 'https://example.com/avatar.png',
    });

    expect(result.success).toBe(true);
  });

  it('accepts null avatar to clear the image', () => {
    const result = updateUserSchema.safeParse({
      avatar: null,
    });

    expect(result.success).toBe(true);
  });

  it('rejects empty update payloads', () => {
    const result = updateUserSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it('requires new password when current password is provided', () => {
    const result = updateUserSchema.safeParse({
      currentPassword: 'Password123!',
    });

    expect(result.success).toBe(false);
  });

  it('accepts password change payloads', () => {
    const result = updateUserSchema.safeParse({
      currentPassword: 'Password123!',
      newPassword: 'NewPassword123!',
    });

    expect(result.success).toBe(true);
  });

  it('rejects invalid avatar URLs', () => {
    const result = updateUserSchema.safeParse({
      avatar: 'not-a-url',
    });

    expect(result.success).toBe(false);
  });

  it('accepts admin-only fields in the schema', () => {
    const result = updateUserSchema.safeParse({
      email: 'admin@example.com',
      role: 'ADMIN',
      isActive: false,
    });

    expect(result.success).toBe(true);
  });

  it('applies pagination defaults for user listing', () => {
    const result = listUsersQuerySchema.safeParse({});

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.limit).toBe(20);
      expect(result.data.sortBy).toBe('createdAt');
      expect(result.data.sortOrder).toBe('desc');
    }
  });

  it('accepts search, filter, and sorting query params for user listing', () => {
    const result = listUsersQuerySchema.safeParse({
      page: 2,
      limit: 10,
      search: 'sam',
      role: 'ADMIN',
      isActive: 'true',
      sortBy: 'email',
      sortOrder: 'asc',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.isActive).toBe(true);
    }
  });
});
