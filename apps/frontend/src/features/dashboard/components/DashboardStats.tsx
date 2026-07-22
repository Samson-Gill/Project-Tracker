'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  FolderKanban,
  ListTodo,
  Users,
} from 'lucide-react';
import type { DashboardStatistics } from '@project-tracker/shared/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface DashboardStatsProps {
  statistics?: DashboardStatistics;
  isLoading?: boolean;
}

const statCards = [
  {
    key: 'activeProjects',
    title: 'Active Projects',
    description: 'Currently in progress',
    icon: FolderKanban,
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-500/10',
    getValue: (stats: DashboardStatistics) => stats.activeProjects,
  },
  {
    key: 'tasksInProgress',
    title: 'Tasks In Progress',
    description: 'Active and in review',
    icon: ListTodo,
    color: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-500/10',
    getValue: (stats: DashboardStatistics) => stats.tasksInProgress,
  },
  {
    key: 'completedTasks',
    title: 'Completed Tasks',
    description: 'Finished this cycle',
    icon: CheckCircle2,
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-500/10',
    getValue: (stats: DashboardStatistics) => stats.completedTasks,
  },
  {
    key: 'overdueTasks',
    title: 'Overdue Tasks',
    description: 'Need attention',
    icon: AlertTriangle,
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-500/10',
    getValue: (stats: DashboardStatistics) => stats.overdueTasks,
  },
  {
    key: 'totalProjects',
    title: 'Total Projects',
    description: 'Across your workspace',
    icon: FolderKanban,
    color: 'text-slate-600 dark:text-slate-300',
    bg: 'bg-slate-500/10',
    getValue: (stats: DashboardStatistics) => stats.totalProjects,
  },
  {
    key: 'teamMembers',
    title: 'Team Members',
    description: 'Collaborators involved',
    icon: Users,
    color: 'text-cyan-600 dark:text-cyan-400',
    bg: 'bg-cyan-500/10',
    getValue: (stats: DashboardStatistics) => stats.teamMembers,
  },
] as const;

export function DashboardStats({ statistics, isLoading }: DashboardStatsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      {statCards.map((stat) => {
        const Icon = stat.icon;

        return (
          <Card key={stat.key} className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={cn('rounded-lg p-2', stat.bg)}>
                <Icon className={cn('h-4 w-4', stat.color)} />
              </div>
            </CardHeader>
            <CardContent>
              {isLoading || !statistics ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <>
                  <p className="text-3xl font-bold tracking-tight">{stat.getValue(statistics)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{stat.description}</p>
                </>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export function DashboardSummaryBar({ statistics, isLoading }: DashboardStatsProps) {
  if (isLoading || !statistics) {
    return <Skeleton className="h-10 w-full rounded-lg" />;
  }

  const completionRate =
    statistics.totalTasks > 0
      ? Math.round((statistics.completedTasks / statistics.totalTasks) * 100)
      : 0;

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-muted/30 px-4 py-3 text-sm">
      <div className="flex items-center gap-2">
        <Clock3 className="h-4 w-4 text-muted-foreground" />
        <span className="text-muted-foreground">Completion rate</span>
        <span className="font-semibold">{completionRate}%</span>
      </div>
      <div className="hidden h-4 w-px bg-border sm:block" />
      <div className="flex items-center gap-2">
        <ListTodo className="h-4 w-4 text-muted-foreground" />
        <span className="text-muted-foreground">Total tasks</span>
        <span className="font-semibold">{statistics.totalTasks}</span>
      </div>
    </div>
  );
}
