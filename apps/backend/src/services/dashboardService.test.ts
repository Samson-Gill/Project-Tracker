import type { ProjectWithRelations } from '../utils/projectMapper';
import { DashboardService } from './dashboardService';

const requesterId = '11111111-1111-1111-1111-111111111111';
const projectId = '55555555-5555-5555-5555-555555555555';

const baseProject: ProjectWithRelations = {
  id: projectId,
  name: 'Website Redesign',
  description: 'Modernize the company website.',
  color: '#3B82F6',
  status: 'ACTIVE',
  startDate: new Date('2026-01-15T00:00:00.000Z'),
  endDate: new Date('2026-06-30T00:00:00.000Z'),
  createdById: requesterId,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  members: [],
  tasks: [{ status: 'DONE' }, { status: 'IN_PROGRESS' }],
};

const baseTask = {
  id: '88888888-8888-8888-8888-888888888888',
  title: 'Design homepage',
  description: null,
  priority: 'HIGH' as const,
  status: 'IN_PROGRESS' as const,
  dueDate: new Date('2026-08-01T00:00:00.000Z'),
  assignedToId: requesterId,
  projectId,
  createdAt: new Date('2026-01-02T00:00:00.000Z'),
  updatedAt: new Date('2026-01-03T00:00:00.000Z'),
  assignedTo: {
    id: requesterId,
    firstName: 'Sam',
    lastName: 'Song',
    email: 'sam@example.com',
    avatar: null,
  },
  project: {
    id: projectId,
    name: 'Website Redesign',
    color: '#3B82F6',
  },
};

describe('DashboardService', () => {
  const dashboard = {
    getAggregations: jest.fn(),
    getRecentProjects: jest.fn(),
    getRecentTasks: jest.fn(),
    getUpcomingDeadlines: jest.fn(),
    getRecentActivity: jest.fn(),
  };

  const service = new DashboardService(dashboard as never);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns aggregated dashboard data for a member', async () => {
    dashboard.getAggregations.mockResolvedValue({
      statistics: {
        totalProjects: 2,
        activeProjects: 1,
        totalTasks: 10,
        tasksInProgress: 4,
        completedTasks: 3,
        overdueTasks: 1,
        teamMembers: 5,
      },
      charts: {
        projectStatusCounts: [{ status: 'ACTIVE', count: 1 }],
        taskStatusCounts: [{ status: 'IN_PROGRESS', count: 4 }],
        taskPriorityCounts: [{ priority: 'HIGH', count: 2 }],
        monthlyCompletedTasks: [{ month: 'Jan 2026', count: 3 }],
      },
    });
    dashboard.getRecentProjects.mockResolvedValue([baseProject]);
    dashboard.getRecentTasks.mockResolvedValue([baseTask]);
    dashboard.getUpcomingDeadlines.mockResolvedValue([baseTask]);
    dashboard.getRecentActivity.mockResolvedValue([
      {
        id: 'task-1-updated',
        type: 'TASK_UPDATED',
        title: 'Design homepage',
        description: 'Task updated in Website Redesign',
        entityId: baseTask.id,
        projectId,
        projectName: 'Website Redesign',
        userName: 'Sam Song',
        createdAt: baseTask.updatedAt,
      },
    ]);

    const result = await service.getDashboard(requesterId, 'MEMBER');

    expect(dashboard.getAggregations).toHaveBeenCalledWith(requesterId, false);
    expect(result.statistics.totalProjects).toBe(2);
    expect(result.charts.projectCompletion).toHaveLength(1);
    expect(result.charts.projectCompletion[0]?.label).toBe('Active');
    expect(result.recentProjects).toHaveLength(1);
    expect(result.recentProjects[0]?.name).toBe('Website Redesign');
    expect(result.recentTasks[0]?.projectName).toBe('Website Redesign');
    expect(result.upcomingDeadlines[0]?.title).toBe('Design homepage');
    expect(result.recentActivity[0]?.type).toBe('TASK_UPDATED');
  });

  it('uses admin access when requester is an admin', async () => {
    dashboard.getAggregations.mockResolvedValue({
      statistics: {
        totalProjects: 0,
        activeProjects: 0,
        totalTasks: 0,
        tasksInProgress: 0,
        completedTasks: 0,
        overdueTasks: 0,
        teamMembers: 0,
      },
      charts: {
        projectStatusCounts: [],
        taskStatusCounts: [],
        taskPriorityCounts: [],
        monthlyCompletedTasks: [],
      },
    });
    dashboard.getRecentProjects.mockResolvedValue([]);
    dashboard.getRecentTasks.mockResolvedValue([]);
    dashboard.getUpcomingDeadlines.mockResolvedValue([]);
    dashboard.getRecentActivity.mockResolvedValue([]);

    await service.getDashboard(requesterId, 'ADMIN');

    expect(dashboard.getAggregations).toHaveBeenCalledWith(requesterId, true);
    expect(dashboard.getRecentProjects).toHaveBeenCalledWith(requesterId, true, 5);
  });
});
