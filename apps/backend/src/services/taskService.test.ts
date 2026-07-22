import type { ProjectWithRelations } from '../utils/projectMapper';
import type { TaskWithRelations } from '../utils/taskMapper';
import { TaskService } from './taskService';
import { ForbiddenError, NotFoundError } from '../errors';

const creatorId = '11111111-1111-1111-1111-111111111111';
const adminId = '22222222-2222-2222-2222-222222222222';
const memberId = '33333333-3333-3333-3333-333333333333';
const assigneeId = '44444444-4444-4444-4444-444444444444';
const otherUserId = '55555555-5555-5555-5555-555555555555';
const projectId = '66666666-6666-6666-6666-666666666666';
const taskId = '77777777-7777-7777-7777-777777777777';

const baseProject: ProjectWithRelations = {
  id: projectId,
  name: 'Website Redesign',
  description: 'Modernize the company website.',
  color: '#3B82F6',
  status: 'ACTIVE',
  startDate: null,
  endDate: null,
  createdById: creatorId,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  members: [
    {
      id: '88888888-8888-8888-8888-888888888888',
      projectId,
      userId: creatorId,
      joinedAt: new Date('2026-01-01T00:00:00.000Z'),
      user: {
        id: creatorId,
        firstName: 'Sam',
        lastName: 'Song',
        email: 'sam@example.com',
        avatar: null,
      },
    },
    {
      id: '99999999-9999-9999-9999-999999999999',
      projectId,
      userId: memberId,
      joinedAt: new Date('2026-01-02T00:00:00.000Z'),
      user: {
        id: memberId,
        firstName: 'Jordan',
        lastName: 'Lee',
        email: 'jordan@example.com',
        avatar: null,
      },
    },
  ],
  tasks: [],
};

const baseTask: TaskWithRelations = {
  id: taskId,
  title: 'Design homepage',
  description: 'Create wireframes and mockups.',
  priority: 'HIGH',
  status: 'TODO',
  dueDate: new Date('2026-03-15T00:00:00.000Z'),
  assignedToId: assigneeId,
  projectId,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  assignedTo: {
    id: assigneeId,
    firstName: 'Taylor',
    lastName: 'Morgan',
    email: 'taylor@example.com',
    avatar: null,
  },
};

function createMocks() {
  return {
    tasks: {
      findById: jest.fn(),
      findByIdAndProjectId: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    projects: {
      findById: jest.fn(),
      isMember: jest.fn(),
    },
    users: {
      findById: jest.fn(),
    },
  };
}

describe('TaskService', () => {
  let mocks: ReturnType<typeof createMocks>;
  let service: TaskService;

  beforeEach(() => {
    mocks = createMocks();
    service = new TaskService(mocks.tasks, mocks.projects, mocks.users);
  });

  it('lists tasks with pagination for project members', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findMany.mockResolvedValue([baseTask]);
    mocks.tasks.count.mockResolvedValue(1);

    const result = await service.listTasks(
      projectId,
      { page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc' },
      memberId,
      'MEMBER',
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0].title).toBe('Design homepage');
    expect(result.items[0].assignedTo?.email).toBe('taylor@example.com');
    expect(result.total).toBe(1);
  });

  it('forbids non-members from listing tasks', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);

    await expect(
      service.listTasks(
        projectId,
        { page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc' },
        otherUserId,
        'MEMBER',
      ),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('returns a task for authorized users', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(baseTask);

    const task = await service.getTaskById(projectId, taskId, memberId, 'MEMBER');

    expect(task.id).toBe(taskId);
    expect(task.priority).toBe('HIGH');
  });

  it('throws when task does not exist in project', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(null);

    await expect(
      service.getTaskById(projectId, taskId, memberId, 'MEMBER'),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('creates a task for project members', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.users.findById.mockResolvedValue({ id: memberId, isActive: true });
    mocks.projects.isMember.mockResolvedValue(true);
    mocks.tasks.create.mockResolvedValue({
      ...baseTask,
      assignedToId: memberId,
      assignedTo: baseProject.members[1].user,
    });

    const task = await service.createTask(
      projectId,
      {
        title: 'Design homepage',
        priority: 'HIGH',
        dueDate: '2026-03-15',
        assignedToId: memberId,
      },
      memberId,
      'MEMBER',
    );

    expect(task.title).toBe('Design homepage');
    expect(mocks.tasks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Design homepage',
        priority: 'HIGH',
        projectId,
        assignedToId: memberId,
      }),
    );
  });

  it('rejects assigning to non-members', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.users.findById.mockResolvedValue({ id: otherUserId, isActive: true });
    mocks.projects.isMember.mockResolvedValue(false);

    await expect(
      service.createTask(
        projectId,
        {
          title: 'Design homepage',
          assignedToId: otherUserId,
        },
        memberId,
        'MEMBER',
      ),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('updates tasks for project members', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(baseTask);
    mocks.tasks.update.mockResolvedValue({
      ...baseTask,
      title: 'Updated homepage design',
      priority: 'MEDIUM',
    });

    const task = await service.updateTask(
      projectId,
      taskId,
      { title: 'Updated homepage design', priority: 'MEDIUM' },
      memberId,
      'MEMBER',
    );

    expect(task.title).toBe('Updated homepage design');
    expect(task.priority).toBe('MEDIUM');
  });

  it('changes task status', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(baseTask);
    mocks.tasks.update.mockResolvedValue({
      ...baseTask,
      status: 'DONE',
    });

    const task = await service.changeStatus(
      projectId,
      taskId,
      { status: 'DONE' },
      memberId,
      'MEMBER',
    );

    expect(task.status).toBe('DONE');
  });

  it('assigns a task to a project member', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(baseTask);
    mocks.users.findById.mockResolvedValue({ id: memberId, isActive: true });
    mocks.projects.isMember.mockResolvedValue(true);
    mocks.tasks.update.mockResolvedValue({
      ...baseTask,
      assignedToId: memberId,
      assignedTo: baseProject.members[1].user,
    });

    const task = await service.assignTask(
      projectId,
      taskId,
      { assignedToId: memberId },
      memberId,
      'MEMBER',
    );

    expect(task.assignedTo?.id).toBe(memberId);
  });

  it('unassigns a task', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(baseTask);
    mocks.tasks.update.mockResolvedValue({
      ...baseTask,
      assignedToId: null,
      assignedTo: null,
    });

    const task = await service.assignTask(
      projectId,
      taskId,
      { assignedToId: null },
      memberId,
      'MEMBER',
    );

    expect(task.assignedTo).toBeNull();
  });

  it('deletes tasks for project members', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(baseTask);

    await service.deleteTask(projectId, taskId, memberId, 'MEMBER');

    expect(mocks.tasks.delete).toHaveBeenCalledWith(taskId);
  });

  it('allows admins to manage tasks without membership', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(baseTask);

    await service.deleteTask(projectId, taskId, adminId, 'ADMIN');

    expect(mocks.tasks.delete).toHaveBeenCalledWith(taskId);
  });

  it('throws when project does not exist', async () => {
    mocks.projects.findById.mockResolvedValue(null);

    await expect(
      service.listTasks(
        projectId,
        { page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc' },
        adminId,
        'ADMIN',
      ),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
