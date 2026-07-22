import { toSafeComment } from './commentMapper';

describe('commentMapper', () => {
  const baseComment = {
    id: '11111111-1111-1111-1111-111111111111',
    message: 'Mockups approved by the design team.',
    userId: '22222222-2222-2222-2222-222222222222',
    taskId: '33333333-3333-3333-3333-333333333333',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    user: {
      id: '22222222-2222-2222-2222-222222222222',
      firstName: 'Jordan',
      lastName: 'Lee',
      email: 'jordan@example.com',
      avatar: null,
    },
  };

  it('maps a comment with author to SafeComment', () => {
    const result = toSafeComment(baseComment);

    expect(result.id).toBe(baseComment.id);
    expect(result.message).toBe('Mockups approved by the design team.');
    expect(result.taskId).toBe(baseComment.taskId);
    expect(result.author).toEqual({
      id: '22222222-2222-2222-2222-222222222222',
      firstName: 'Jordan',
      lastName: 'Lee',
      email: 'jordan@example.com',
      avatar: null,
    });
    expect(result.createdAt).toBe('2026-01-01T00:00:00.000Z');
    expect(result.updatedAt).toBe('2026-01-02T00:00:00.000Z');
  });
});
