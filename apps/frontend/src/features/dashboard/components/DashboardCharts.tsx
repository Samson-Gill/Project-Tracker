'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { DashboardCharts as DashboardChartsData } from '@project-tracker/shared/types';
import {
  MonthlyCompletedChart,
  PriorityChart,
  ProjectCompletionChart,
  TaskStatusChart,
} from './charts';

interface DashboardChartsProps {
  charts?: DashboardChartsData;
  isLoading?: boolean;
}

export function DashboardCharts({ charts, isLoading }: DashboardChartsProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <ProjectCompletionChart data={charts?.projectCompletion} isLoading={isLoading} />
        <TaskStatusChart data={charts?.taskStatus} isLoading={isLoading} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PriorityChart data={charts?.priority} isLoading={isLoading} />
        <MonthlyCompletedChart data={charts?.monthlyCompletedTasks} isLoading={isLoading} />
      </div>
    </div>
  );
}

export function DashboardChartsHeader() {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h2 className="text-h2 tracking-tight">Analytics</h2>
        <p className="text-copy text-muted-foreground">Visual insights into your workspace</p>
      </div>
      <Link
        href="/projects"
        className="inline-flex items-center gap-1 text-label font-semibold uppercase tracking-wide text-primary hover:text-primary/80"
      >
        View projects
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
