import type { ProjectWithRelations } from '../utils/projectMapper';
import { ProjectService } from './projectService';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../errors';

const creatorId = '11111111-1111-1111-1111-111111111111';
const adminId = '22222222-2222-2222-2222-222222222222';
const memberId = '33333333-3333-3333-3333-333333333333';
const otherUserId = '44444444-4444-4444-4444-444444444444';
const projectId = '55555555-5555-5555-5555-555555555555';

const baseProject: ProjectWithRelations = {
  id: projectId,
  name: 'Website Redesign',
  description: 'Modernize the company website.',
  color: '#3B82F6',
  status: 'ACTIVE',
  startDate: new Date('2026-01-15T00:00:00.000Z'),
  endDate: new Date('2026-06-30T00:00:00.000Z'),
  createdById: creatorId,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  members: [
    {
      id: '66666666-6666-6666-6666-666666666666',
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
      id: '77777777-7777-7777-7777-777777777777',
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
  tasks: [
    { status: 'DONE' },
    { status: 'DONE' },
    { status: 'TODO' },
    { status: 'IN_PROGRESS' },
  ],
};

function createMocks() {
  return {
    projects: {
      findById: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      isMember: jest.fn(),
      addMember: jest.fn(),
      removeMember: jest.fn(),
    },
    users: {
      findById: jest.fn(),
    },
  };
}

describe('ProjectService', () => {
  let mocks: ReturnType<typeof createMocks>;
  let service: ProjectService;

  beforeEach(() => {
    mocks = createMocks();
    service = new ProjectService(mocks.projects, mocks.users);
  });

  it('lists projects with pagination', async () => {
    mocks.projects.findMany.mockResolvedValue([baseProject]);
    mocks.projects.count.mockResolvedValue(1);

    const result = await service.listProjects(
      { page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc' },
      memberId,
      'MEMBER',
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0].progress).toBe(50);
    expect(result.items[0].taskCount).toBe(4);
    expect(result.items[0].memberCount).toBe(2);
    expect(result.items[0].members).toBeUndefined();
  });

  it('returns a project with members for authorized users', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);

    const project = await service.getProjectById(projectId, memberId, 'MEMBER');

    expect(project.id).toBe(projectId);
    expect(project.members).toHaveLength(2);
    expect(project.progress).toBe(50);
  });

  it('allows admins to fetch any project', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);

    const project = await service.getProjectById(projectId, adminId, 'ADMIN');

    expect(project.id).toBe(projectId);
  });

  it('forbids non-members from fetching projects', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);

    await expect(
      service.getProjectById(projectId, otherUserId, 'MEMBER'),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('throws when project does not exist', async () => {
    mocks.projects.findById.mockResolvedValue(null);

    await expect(
      service.getProjectById(projectId, adminId, 'ADMIN'),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('creates a project for the requester', async () => {
    mocks.users.findById.mockResolvedValue({
      id: memberId,
      isActive: true,
    });
    mocks.projects.create.mockResolvedValue(baseProject);

    const project = await service.createProject(
      {
        name: 'Website Redesign',
        memberIds: [memberId],
      },
      creatorId,
    );

    expect(project.name).toBe('Website Redesign');
    expect(mocks.projects.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Website Redesign',
        createdById: creatorId,
        memberIds: [memberId],
      }),
    );
  });

  it('rejects create when a member does not exist', async () => {
    mocks.users.findById.mockResolvedValue(null);

    await expect(
      service.createProject(
        {
          name: 'Website Redesign',
          memberIds: [memberId],
        },
        creatorId,
      ),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('updates projects for creators and admins', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.projects.update.mockResolvedValue({
      ...baseProject,
      name: 'Updated Project',
      status: 'ON_HOLD',
    });

    const project = await service.updateProject(
      projectId,
      { name: 'Updated Project', status: 'ON_HOLD' },
      creatorId,
      'MEMBER',
    );

    expect(project.name).toBe('Updated Project');
    expect(project.status).toBe('ON_HOLD');
  });

  it('forbids members from updating projects they do not own', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);

    await expect(
      service.updateProject(
        projectId,
        { name: 'Updated Project' },
        memberId,
        'MEMBER',
      ),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('deletes projects for creators and admins', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);

    await service.deleteProject(projectId, creatorId, 'MEMBER');

    expect(mocks.projects.delete).toHaveBeenCalledWith(projectId);
  });

  it('lists project members for authorized users', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);

    const members = await service.listMembers(projectId, memberId, 'MEMBER');

    expect(members).toHaveLength(2);
    expect(members[0].email).toBe('sam@example.com');
  });

  it('adds a member to a project', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.users.findById.mockResolvedValue({
      id: otherUserId,
      isActive: true,
    });
    mocks.projects.isMember.mockResolvedValue(false);
    mocks.projects.addMember.mockResolvedValue({
      ...baseProject,
      members: [
        ...baseProject.members,
        {
          id: '88888888-8888-8888-8888-888888888888',
          projectId,
          userId: otherUserId,
          joinedAt: new Date('2026-01-03T00:00:00.000Z'),
          user: {
            id: otherUserId,
            firstName: 'Taylor',
            lastName: 'Morgan',
            email: 'taylor@example.com',
            avatar: null,
          },
        },
      ],
    });

    const member = await service.addMember(
      projectId,
      { userId: otherUserId },
      creatorId,
      'MEMBER',
    );

    expect(member.userId).toBe(otherUserId);
  });

  it('rejects adding an existing member', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.users.findById.mockResolvedValue({
      id: memberId,
      isActive: true,
    });
    mocks.projects.isMember.mockResolvedValue(true);

    await expect(
      service.addMember(projectId, { userId: memberId }, creatorId, 'MEMBER'),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('removes a member from a project', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);
    mocks.projects.isMember.mockResolvedValue(true);

    await service.removeMember(projectId, memberId, creatorId, 'MEMBER');

    expect(mocks.projects.removeMember).toHaveBeenCalledWith(projectId, memberId);
  });

  it('prevents removing the project creator', async () => {
    mocks.projects.findById.mockResolvedValue(baseProject);

    await expect(
      service.removeMember(projectId, creatorId, adminId, 'ADMIN'),
    ).rejects.toBeInstanceOf(BadRequestError);
  });
});
