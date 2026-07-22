import type { Task } from '@prisma/client';
import { prisma } from '../config/database';
import { TaskRepository } from './taskRepository';

jest.mock('../config/database', () => ({
  prisma: {
    task: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

const mockTask = prisma.task as jest.Mocked<typeof prisma.task>;

describe('TaskRepository', () => {
  const repository = new TaskRepository();
  const projectId = '22222222-2222-2222-2222-222222222222';

  const baseTask: Task = {
    id: '33333333-3333-3333-3333-333333333333',
    title: 'Test Task',
    description: null,
    priority: 'MEDIUM',
    status: 'TODO',
    dueDate: null,
    assignedToId: null,
    projectId,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a task', async () => {
    mockTask.create.mockResolvedValue(baseTask as never);

    const task = await repository.create({
      title: 'Test Task',
      projectId,
    });

    expect(mockTask.create).toHaveBeenCalled();
    expect(task).toEqual(baseTask);
  });

  it('finds task by id', async () => {
    mockTask.findUnique.mockResolvedValue(baseTask as never);

    const task = await repository.findById(baseTask.id);

    expect(mockTask.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: baseTask.id } }),
    );
    expect(task).toBeDefined();
  });

  it('lists tasks for a project', async () => {
    mockTask.findMany.mockResolvedValue([baseTask] as never);

    const tasks = await repository.findMany({
      projectId,
      page: 1,
      limit: 20,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });

    expect(mockTask.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ projectId }),
      }),
    );
    expect(tasks).toEqual([baseTask]);
  });

  it('updates task status', async () => {
    const updated = { ...baseTask, status: 'IN_PROGRESS' as const };
    mockTask.update.mockResolvedValue(updated as never);

    const task = await repository.update(baseTask.id, { status: 'IN_PROGRESS' });

    expect(mockTask.update).toHaveBeenCalledWith({
      where: { id: baseTask.id },
      data: { status: 'IN_PROGRESS' },
      include: expect.any(Object),
    });
    expect(task.status).toBe('IN_PROGRESS');
  });

  it('deletes a task', async () => {
    mockTask.delete.mockResolvedValue(baseTask);

    await repository.delete(baseTask.id);

    expect(mockTask.delete).toHaveBeenCalledWith({ where: { id: baseTask.id } });
  });
});
