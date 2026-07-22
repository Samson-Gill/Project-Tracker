import type { UserRole } from '@prisma/client';
import type {
  DashboardActivity,
  DashboardDeadline,
  DashboardResponse,
  DashboardTask,
} from '@project-tracker/shared/types';
import { dashboardRepository } from '../repositories';
import { toDashboardCharts } from '../utils/dashboardChartMapper';
import { toSafeProject } from '../utils/projectMapper';
import { toSafeTask } from '../utils/taskMapper';

const DASHBOARD_LIMITS = {
  recentProjects: 5,
  recentTasks: 5,
  upcomingDeadlines: 5,
  recentActivity: 8,
} as const;

export class DashboardService {
  constructor(private readonly dashboard = dashboardRepository) {}

  async getDashboard(requesterId: string, requesterRole: UserRole): Promise<DashboardResponse> {
    const isAdmin = requesterRole === 'ADMIN';

    const [aggregations, recentProjects, recentTasks, upcomingDeadlines, recentActivity] =
      await Promise.all([
        this.dashboard.getAggregations(requesterId, isAdmin),
        this.dashboard.getRecentProjects(
          requesterId,
          isAdmin,
          DASHBOARD_LIMITS.recentProjects,
        ),
        this.dashboard.getRecentTasks(requesterId, isAdmin, DASHBOARD_LIMITS.recentTasks),
        this.dashboard.getUpcomingDeadlines(
          requesterId,
          isAdmin,
          DASHBOARD_LIMITS.upcomingDeadlines,
        ),
        this.dashboard.getRecentActivity(
          requesterId,
          isAdmin,
          DASHBOARD_LIMITS.recentActivity,
        ),
      ]);

    return {
      statistics: aggregations.statistics,
      charts: toDashboardCharts(aggregations.charts),
      recentProjects: recentProjects.map((project) => toSafeProject(project)),
      recentTasks: recentTasks.map((task) => this.toDashboardTask(task)),
      upcomingDeadlines: upcomingDeadlines.map((task) => this.toDashboardDeadline(task)),
      recentActivity: recentActivity.map((activity) => this.toDashboardActivity(activity)),
    };
  }

  private toDashboardTask(
    task: Awaited<ReturnType<typeof dashboardRepository.getRecentTasks>>[number],
  ): DashboardTask {
    const safeTask = toSafeTask(task);

    return {
      ...safeTask,
      projectName: task.project.name,
      projectColor: task.project.color,
    };
  }

  private toDashboardDeadline(
    task: Awaited<ReturnType<typeof dashboardRepository.getUpcomingDeadlines>>[number],
  ): DashboardDeadline {
    return {
      id: task.id,
      title: task.title,
      dueDate: task.dueDate!.toISOString(),
      status: task.status,
      priority: task.priority,
      projectId: task.project.id,
      projectName: task.project.name,
      projectColor: task.project.color,
    };
  }

  private toDashboardActivity(
    activity: Awaited<ReturnType<typeof dashboardRepository.getRecentActivity>>[number],
  ): DashboardActivity {
    return {
      id: activity.id,
      type: activity.type,
      title: activity.title,
      description: activity.description,
      entityId: activity.entityId,
      projectId: activity.projectId,
      projectName: activity.projectName,
      userName: activity.userName,
      createdAt: activity.createdAt.toISOString(),
    };
  }
}

export const dashboardService = new DashboardService();
