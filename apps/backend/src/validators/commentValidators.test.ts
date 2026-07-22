import {
  commentParamSchema,
  createCommentSchema,
  listCommentsQuerySchema,
} from '@project-tracker/shared/validators';

describe('comment validators', () => {
  it('accepts valid comment creation payloads', () => {
    const result = createCommentSchema.safeParse({
      message: 'Looks good to me.',
    });

    expect(result.success).toBe(true);
  });

  it('rejects empty comment messages', () => {
    const result = createCommentSchema.safeParse({
      message: '   ',
    });

    expect(result.success).toBe(false);
  });

  it('rejects comment messages that exceed the max length', () => {
    const result = createCommentSchema.safeParse({
      message: 'a'.repeat(5001),
    });

    expect(result.success).toBe(false);
  });

  it('applies pagination defaults for comment listing', () => {
    const result = listCommentsQuerySchema.safeParse({});

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.limit).toBe(20);
      expect(result.data.sortBy).toBe('createdAt');
      expect(result.data.sortOrder).toBe('desc');
    }
  });

  it('accepts sorting query params for comment listing', () => {
    const result = listCommentsQuerySchema.safeParse({
      page: 2,
      limit: 10,
      search: 'looks good',
      sortBy: 'updatedAt',
      sortOrder: 'asc',
    });

    expect(result.success).toBe(true);
  });

  it('validates comment route params', () => {
    const result = commentParamSchema.safeParse({
      id: '11111111-1111-1111-1111-111111111111',
      taskId: '22222222-2222-2222-2222-222222222222',
      commentId: '33333333-3333-3333-3333-333333333333',
    });

    expect(result.success).toBe(true);
  });

  it('rejects invalid comment route params', () => {
    const result = commentParamSchema.safeParse({
      id: 'not-a-uuid',
      taskId: '22222222-2222-2222-2222-222222222222',
      commentId: '33333333-3333-3333-3333-333333333333',
    });

    expect(result.success).toBe(false);
  });
});
