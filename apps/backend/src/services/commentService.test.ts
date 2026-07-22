import type { ProjectWithRelations } from '../utils/projectMapper';
import type { CommentWithRelations } from '../utils/commentMapper';
import type { TaskWithRelations } from '../utils/taskMapper';
import { CommentService } from './commentService';
import { ForbiddenError, NotFoundError } from '../errors';

const creatorId = '11111111-1111-1111-1111-111111111111';
const adminId = '22222222-2222-2222-2222-222222222222';
const memberId = '33333333-3333-3333-3333-333333333333';
const otherUserId = '55555555-5555-5555-5555-555555555555';
const projectId = '66666666-6666-6666-6666-666666666666';
const taskId = '77777777-7777-7777-7777-777777777777';
const commentId = '88888888-8888-8888-8888-888888888888';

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
      id: '99999999-9999-9999-9999-999999999999',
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
      id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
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
  dueDate: null,
  assignedToId: null,
  projectId,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  assignedTo: null,
};

const baseComment: CommentWithRelations = {
  id: commentId,
  message: 'Looks good to me.',
  userId: memberId,
  taskId,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  user: {
    id: memberId,
    firstName: 'Jordan',
    lastName: 'Lee',
    email: 'jordan@example.com',
    avatar: null,
  },
};

function createMocks() {
  return {
    comments: {
      findByIdAndTaskId: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
    tasks: {
      findByIdAndProjectId: jest.fn(),
    },
    projects: {
      findById: jest.fn(),
    },
  };
}

describe('CommentService', () => {
  let mocks: ReturnType<typeof createMocks>;
  let service: CommentService;

  beforeEach(() => {
    mocks = createMocks();
    service = new CommentService(mocks.comments, mocks.tasks, mocks.projects);
  });

  it('lists comments with pagination for project members', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(baseTask);
    mocks.comments.findMany.mockResolvedValue([baseComment]);
    mocks.comments.count.mockResolvedValue(1);

    const result = await service.listComments(
      projectId,
      taskId,
      { page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc' },
      memberId,
      'MEMBER',
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0].message).toBe('Looks good to me.');
    expect(result.items[0].author.email).toBe('jordan@example.com');
    expect(result.total).toBe(1);
  });

  it('forbids non-members from listing comments', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);

    await expect(
      service.listComments(
        projectId,
        taskId,
        { page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc' },
        otherUserId,
        'MEMBER',
      ),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('throws when task does not exist in project', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(null);

    await expect(
      service.listComments(
        projectId,
        taskId,
        { page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc' },
        memberId,
        'MEMBER',
      ),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('creates a comment for project members', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(baseTask);
    mocks.comments.create.mockResolvedValue(baseComment);

    const comment = await service.createComment(
      projectId,
      taskId,
      { message: 'Looks good to me.' },
      memberId,
      'MEMBER',
    );

    expect(comment.message).toBe('Looks good to me.');
    expect(comment.author.id).toBe(memberId);
    expect(mocks.comments.create).toHaveBeenCalledWith({
      message: 'Looks good to me.',
      userId: memberId,
      taskId,
    });
  });

  it('forbids non-members from creating comments', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);

    await expect(
      service.createComment(
        projectId,
        taskId,
        { message: 'Looks good to me.' },
        otherUserId,
        'MEMBER',
      ),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('allows users to delete their own comments', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(baseTask);
    mocks.comments.findByIdAndTaskId.mockResolvedValue(baseComment);

    await service.deleteComment(projectId, taskId, commentId, memberId, 'MEMBER');

    expect(mocks.comments.delete).toHaveBeenCalledWith(commentId);
  });

  it('forbids deleting another users comment', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(baseTask);
    mocks.comments.findByIdAndTaskId.mockResolvedValue(baseComment);

    await expect(
      service.deleteComment(projectId, taskId, commentId, otherUserId, 'MEMBER'),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('allows admins to delete any comment', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(baseTask);
    mocks.comments.findByIdAndTaskId.mockResolvedValue(baseComment);

    await service.deleteComment(projectId, taskId, commentId, adminId, 'ADMIN');

    expect(mocks.comments.delete).toHaveBeenCalledWith(commentId);
  });

  it('throws when comment does not exist on task', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.tasks.findByIdAndProjectId.mockResolvedValue(baseTask);
    mocks.comments.findByIdAndTaskId.mockResolvedValue(null);

    await expect(
      service.deleteComment(projectId, taskId, commentId, memberId, 'MEMBER'),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('throws when project does not exist', async () => {
    mocks.projects.findById.mockResolvedValue(null);

    await expect(
      service.listComments(
        projectId,
        taskId,
        { page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc' },
        adminId,
        'ADMIN',
      ),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
