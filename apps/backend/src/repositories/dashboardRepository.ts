import { Prisma } from '@prisma/client';
import type { ProjectWithRelations } from '../utils/projectMapper';
import type { TaskWithRelations } from '../utils/taskMapper';
import { BaseRepository } from './baseRepository';

const projectInclude = {
  members: {
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          avatar: true,
        },
      },
    },
    orderBy: { joinedAt: 'asc' as const },
  },
  tasks: {
    select: { status: true },
  },
} satisfies Prisma.ProjectInclude;

const taskInclude = {
  assignedTo: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      avatar: true,
    },
  },
  project: {
    select: {
      id: true,
      name: true,
      color: true,
    },
  },
} satisfies Prisma.TaskInclude;

type TaskWithProject = TaskWithRelations & {
  project: {
    id: string;
    name: string;
    color: string | null;
  };
};

type ActivitySource = {
  id: string;
  type: 'TASK_CREATED' | 'TASK_UPDATED' | 'PROJECT_CREATED' | 'COMMENT_ADDED';
  title: string;
  description: string;
  entityId: string;
  projectId?: string;
  projectName?: string;
  userName: string;
  createdAt: Date;
};

type MonthlyCompletedRow = {
  month_start: Date;
  count: bigint;
};

export interface DashboardAggregations {
  statistics: {
    totalProjects: number;
    activeProjects: number;
    totalTasks: number;
    tasksInProgress: number;
    completedTasks: number;
    overdueTasks: number;
    teamMembers: number;
  };
  charts: {
    projectStatusCounts: Array<{ status: string; count: number }>;
    taskStatusCounts: Array<{ status: string; count: number }>;
    taskPriorityCounts: Array<{ priority: string; count: number }>;
    monthlyCompletedTasks: Array<{ month: string; count: number }>;
  };
}

export class DashboardRepository extends BaseRepository {
  private buildProjectAccessFilter(userId: string, isAdmin: boolean): Prisma.ProjectWhereInput {
    if (isAdmin) {
      return {};
    }

    return { members: { some: { userId } } };
  }

  async getAggregations(userId: string, isAdmin: boolean): Promise<DashboardAggregations> {
    const projectWhere = this.buildProjectAccessFilter(userId, isAdmin);
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      totalProjects,
      activeProjects,
      taskStatusCounts,
      teamMembers,
      overdueTasks,
      projectStatusCounts,
      taskPriorityCounts,
      monthlyCompletedRows,
    ] = await Promise.all([
      this.db.project.count({ where: projectWhere }),
      this.db.project.count({ where: { ...projectWhere, status: 'ACTIVE' } }),
      this.db.task.groupBy({
        by: ['status'],
        where: { project: projectWhere },
        _count: { _all: true },
      }),
      this.db.projectMember.findMany({
        where: { project: projectWhere },
        distinct: ['userId'],
        select: { userId: true },
      }),
      this.db.task.count({
        where: {
          project: projectWhere,
          dueDate: { lt: now },
          status: { not: 'DONE' },
        },
      }),
      this.db.project.groupBy({
        by: ['status'],
        where: projectWhere,
        _count: { _all: true },
      }),
      this.db.task.groupBy({
        by: ['priority'],
        where: { project: projectWhere, status: { not: 'DONE' } },
        _count: { _all: true },
      }),
      this.getMonthlyCompletedTasks(userId, isAdmin, sixMonthsAgo),
    ]);

    const statusMap = new Map(taskStatusCounts.map((entry) => [entry.status, entry._count._all]));
    const totalTasks = taskStatusCounts.reduce((sum, entry) => sum + entry._count._all, 0);
    const tasksInProgress =
      (statusMap.get('IN_PROGRESS') ?? 0) + (statusMap.get('REVIEW') ?? 0);
    const completedTasks = statusMap.get('DONE') ?? 0;

    return {
      statistics: {
        totalProjects,
        activeProjects,
        totalTasks,
        tasksInProgress,
        completedTasks,
        overdueTasks,
        teamMembers: teamMembers.length,
      },
      charts: {
        projectStatusCounts: projectStatusCounts.map((entry) => ({
          status: entry.status,
          count: entry._count._all,
        })),
        taskStatusCounts: taskStatusCounts.map((entry) => ({
          status: entry.status,
          count: entry._count._all,
        })),
        taskPriorityCounts: taskPriorityCounts.map((entry) => ({
          priority: entry.priority,
          count: entry._count._all,
        })),
        monthlyCompletedTasks: this.buildMonthlyCompletedSeries(monthlyCompletedRows),
      },
    };
  }

  async getStatistics(userId: string, isAdmin: boolean) {
    const { statistics } = await this.getAggregations(userId, isAdmin);
    return statistics;
  }

  private async getMonthlyCompletedTasks(
    userId: string,
    isAdmin: boolean,
    since: Date,
  ): Promise<MonthlyCompletedRow[]> {
    const accessFilter = isAdmin
      ? Prisma.empty
      : Prisma.sql`AND EXISTS (
          SELECT 1 FROM project_members pm
          WHERE pm.project_id = p.id AND pm.user_id = ${userId}::uuid
        )`;

    return this.db.$queryRaw<MonthlyCompletedRow[]>`
      SELECT
        DATE_TRUNC('month', t.updated_at) AS month_start,
        COUNT(*)::bigint AS count
      FROM tasks t
      INNER JOIN projects p ON t.project_id = p.id
      WHERE t.status = 'DONE'
        AND t.updated_at >= ${since}
        ${accessFilter}
      GROUP BY DATE_TRUNC('month', t.updated_at)
      ORDER BY month_start ASC
    `;
  }

  private buildMonthlyCompletedSeries(rows: MonthlyCompletedRow[]) {
    const now = new Date();
    const countsByMonth = new Map(
      rows.map((row) => {
        const date = new Date(row.month_start);
        const key = `${date.getFullYear()}-${date.getMonth()}`;
        return [key, Number(row.count)] as const;
      }),
    );

    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      const key = `${date.getFullYear()}-${date.getMonth()}`;

      return {
        month: date.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
        count: countsByMonth.get(key) ?? 0,
      };
    });
  }

  async getRecentProjects(
    userId: string,
    isAdmin: boolean,
    limit: number,
  ): Promise<ProjectWithRelations[]> {
    return this.db.project.findMany({
      where: this.buildProjectAccessFilter(userId, isAdmin),
      orderBy: { updatedAt: 'desc' },
      take: limit,
      include: projectInclude,
    });
  }

  async getRecentTasks(
    userId: string,
    isAdmin: boolean,
    limit: number,
  ): Promise<TaskWithProject[]> {
    return this.db.task.findMany({
      where: { project: this.buildProjectAccessFilter(userId, isAdmin) },
      orderBy: { updatedAt: 'desc' },
      take: limit,
      include: taskInclude,
    });
  }

  async getUpcomingDeadlines(
    userId: string,
    isAdmin: boolean,
    limit: number,
  ): Promise<TaskWithProject[]> {
    return this.db.task.findMany({
      where: {
        project: this.buildProjectAccessFilter(userId, isAdmin),
        dueDate: { not: null },
        status: { not: 'DONE' },
      },
      orderBy: { dueDate: 'asc' },
      take: limit,
      include: taskInclude,
    });
  }

  async getRecentActivity(
    userId: string,
    isAdmin: boolean,
    limit: number,
  ): Promise<ActivitySource[]> {
    const projectWhere = this.buildProjectAccessFilter(userId, isAdmin);

    const [tasks, projects, comments] = await Promise.all([
      this.db.task.findMany({
        where: { project: projectWhere },
        orderBy: { updatedAt: 'desc' },
        take: limit,
        include: {
          assignedTo: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
          project: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      this.db.project.findMany({
        where: projectWhere,
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: {
          createdBy: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      this.db.comment.findMany({
        where: {
          task: {
            project: projectWhere,
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
          task: {
            select: {
              id: true,
              title: true,
              project: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      }),
    ]);

    const activity: ActivitySource[] = [];

    for (const task of tasks) {
      const userName = task.assignedTo
        ? `${task.assignedTo.firstName} ${task.assignedTo.lastName}`
        : 'Team member';
      const isNew = task.createdAt.getTime() === task.updatedAt.getTime();

      activity.push({
        id: `task-${task.id}-${isNew ? 'created' : 'updated'}`,
        type: isNew ? 'TASK_CREATED' : 'TASK_UPDATED',
        title: task.title,
        description: isNew
          ? `New task in ${task.project.name}`
          : `Task updated in ${task.project.name}`,
        entityId: task.id,
        projectId: task.project.id,
        projectName: task.project.name,
        userName,
        createdAt: isNew ? task.createdAt : task.updatedAt,
      });
    }

    for (const project of projects) {
      activity.push({
        id: `project-${project.id}`,
        type: 'PROJECT_CREATED',
        title: project.name,
        description: 'New project created',
        entityId: project.id,
        projectId: project.id,
        projectName: project.name,
        userName: `${project.createdBy.firstName} ${project.createdBy.lastName}`,
        createdAt: project.createdAt,
      });
    }

    for (const comment of comments) {
      activity.push({
        id: `comment-${comment.id}`,
        type: 'COMMENT_ADDED',
        title: comment.task.title,
        description: comment.message,
        entityId: comment.id,
        projectId: comment.task.project.id,
        projectName: comment.task.project.name,
        userName: `${comment.user.firstName} ${comment.user.lastName}`,
        createdAt: comment.createdAt,
      });
    }

    return activity
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }
}

export const dashboardRepository = new DashboardRepository();
