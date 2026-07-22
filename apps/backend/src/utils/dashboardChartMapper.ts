import type { DashboardCharts, DashboardChartItem } from '@project-tracker/shared/types';

const PROJECT_STATUS_CHART: Record<string, { label: string; color: string }> = {
  PLANNING: { label: 'Planning', color: '#94a3b8' },
  ACTIVE: { label: 'Active', color: '#3b82f6' },
  ON_HOLD: { label: 'On Hold', color: '#f59e0b' },
  COMPLETED: { label: 'Completed', color: '#22c55e' },
};

const TASK_STATUS_CHART: Record<string, { label: string; color: string }> = {
  TODO: { label: 'To Do', color: '#94a3b8' },
  IN_PROGRESS: { label: 'In Progress', color: '#3b82f6' },
  REVIEW: { label: 'Review', color: '#a855f7' },
  DONE: { label: 'Done', color: '#22c55e' },
};

const TASK_PRIORITY_CHART: Record<string, { label: string; color: string }> = {
  LOW: { label: 'Low', color: '#22c55e' },
  MEDIUM: { label: 'Medium', color: '#f59e0b' },
  HIGH: { label: 'High', color: '#ef4444' },
};

function toChartItems(
  entries: Array<{ key: string; count: number }>,
  config: Record<string, { label: string; color: string }>,
): DashboardChartItem[] {
  return entries
    .filter((entry) => entry.count > 0)
    .map((entry) => ({
      key: entry.key,
      label: config[entry.key]?.label ?? entry.key,
      value: entry.count,
      color: config[entry.key]?.color ?? '#64748b',
    }));
}

export function toDashboardCharts(charts: {
  projectStatusCounts: Array<{ status: string; count: number }>;
  taskStatusCounts: Array<{ status: string; count: number }>;
  taskPriorityCounts: Array<{ priority: string; count: number }>;
  monthlyCompletedTasks: Array<{ month: string; count: number }>;
}): DashboardCharts {
  return {
    projectCompletion: toChartItems(
      charts.projectStatusCounts.map((entry) => ({ key: entry.status, count: entry.count })),
      PROJECT_STATUS_CHART,
    ),
    taskStatus: toChartItems(
      charts.taskStatusCounts.map((entry) => ({ key: entry.status, count: entry.count })),
      TASK_STATUS_CHART,
    ),
    priority: toChartItems(
      charts.taskPriorityCounts.map((entry) => ({ key: entry.priority, count: entry.count })),
      TASK_PRIORITY_CHART,
    ),
    monthlyCompletedTasks: charts.monthlyCompletedTasks,
  };
}
