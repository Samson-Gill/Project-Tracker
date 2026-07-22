import type { Comment } from '@prisma/client';
import { prisma } from '../config/database';
import { CommentRepository } from './commentRepository';

jest.mock('../config/database', () => ({
  prisma: {
    comment: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

const mockComment = prisma.comment as jest.Mocked<typeof prisma.comment>;

describe('CommentRepository', () => {
  const repository = new CommentRepository();
  const taskId = '33333333-3333-3333-3333-333333333333';

  const baseComment: Comment = {
    id: '44444444-4444-4444-4444-444444444444',
    message: 'Test comment',
    userId: '11111111-1111-1111-1111-111111111111',
    taskId,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a comment', async () => {
    mockComment.create.mockResolvedValue(baseComment as never);

    const comment = await repository.create({
      message: 'Test comment',
      userId: baseComment.userId,
      taskId,
    });

    expect(mockComment.create).toHaveBeenCalled();
    expect(comment).toEqual(baseComment);
  });

  it('finds comment by id and task id', async () => {
    mockComment.findFirst.mockResolvedValue(baseComment as never);

    const comment = await repository.findByIdAndTaskId(baseComment.id, taskId);

    expect(mockComment.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: baseComment.id, taskId },
      }),
    );
    expect(comment).toEqual(baseComment);
  });

  it('lists comments for a task', async () => {
    mockComment.findMany.mockResolvedValue([baseComment] as never);

    const comments = await repository.findMany({
      taskId,
      page: 1,
      limit: 20,
      sortBy: 'createdAt',
      sortOrder: 'asc',
    });

    expect(mockComment.findMany).toHaveBeenCalled();
    expect(comments).toEqual([baseComment]);
  });

  it('counts comments', async () => {
    mockComment.count.mockResolvedValue(3);

    const count = await repository.count({ taskId });

    expect(mockComment.count).toHaveBeenCalled();
    expect(count).toBe(3);
  });

  it('deletes a comment', async () => {
    mockComment.delete.mockResolvedValue(baseComment);

    await repository.delete(baseComment.id);

    expect(mockComment.delete).toHaveBeenCalledWith({ where: { id: baseComment.id } });
  });
});
