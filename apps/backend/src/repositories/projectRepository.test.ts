import type { Project } from '@prisma/client';
import { prisma } from '../config/database';
import { ProjectRepository } from './projectRepository';

jest.mock('../config/database', () => ({
  prisma: {
    project: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    projectMember: {
      create: jest.fn(),
      findMany: jest.fn(),
      delete: jest.fn(),
      findUnique: jest.fn(),
    },
  },
}));

const mockProject = prisma.project as jest.Mocked<typeof prisma.project>;

describe('ProjectRepository', () => {
  const repository = new ProjectRepository();

  const baseProject: Project = {
    id: '22222222-2222-2222-2222-222222222222',
    name: 'Test Project',
    description: 'Description',
    color: '#3b82f6',
    status: 'ACTIVE',
    startDate: null,
    endDate: null,
    createdById: '11111111-1111-1111-1111-111111111111',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a project', async () => {
    mockProject.create.mockResolvedValue(baseProject as never);

    const project = await repository.create({
      name: 'Test Project',
      createdById: baseProject.createdById,
    });

    expect(mockProject.create).toHaveBeenCalled();
    expect(project).toEqual(baseProject);
  });

  it('finds project by id', async () => {
    mockProject.findUnique.mockResolvedValue(baseProject as never);

    const project = await repository.findById(baseProject.id);

    expect(mockProject.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: baseProject.id } }),
    );
    expect(project).toEqual(baseProject);
  });

  it('lists projects with filters', async () => {
    mockProject.findMany.mockResolvedValue([baseProject] as never);

    const projects = await repository.findMany({
      page: 1,
      limit: 20,
      sortBy: 'createdAt',
      sortOrder: 'desc',
      userId: baseProject.createdById,
      isAdmin: true,
    });

    expect(mockProject.findMany).toHaveBeenCalled();
    expect(projects).toEqual([baseProject]);
  });

  it('updates a project', async () => {
    const updated = { ...baseProject, name: 'Updated' };
    mockProject.update.mockResolvedValue(updated as never);

    const project = await repository.update(baseProject.id, { name: 'Updated' });

    expect(project.name).toBe('Updated');
  });

  it('deletes a project', async () => {
    mockProject.delete.mockResolvedValue(baseProject);

    await repository.delete(baseProject.id);

    expect(mockProject.delete).toHaveBeenCalledWith({ where: { id: baseProject.id } });
  });
});
