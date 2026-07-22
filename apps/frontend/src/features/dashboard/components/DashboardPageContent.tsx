'use client';

import { PageHeader } from '@/components/layout';
import { ErrorFallback } from '@/components/shared';
import { DashboardCharts, DashboardChartsHeader } from './DashboardCharts';
import { DashboardSkeleton } from './DashboardSkeleton';
import { DashboardStats, DashboardSummaryBar } from './DashboardStats';
import { RecentActivityCard } from './RecentActivityCard';
import { RecentProjectsCard } from './RecentProjectsCard';
import { RecentTasksCard } from './RecentTasksCard';
import { UpcomingDeadlinesCard } from './UpcomingDeadlinesCard';
import { useDashboard } from '../hooks/useDashboard';

export function DashboardPageContent() {
  const { data, isLoading, isError, refetch } = useDashboard();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError) {
    return (
      <ErrorFallback
        title="Unable to load dashboard"
        message="We couldn't fetch your dashboard data. Make sure you're signed in and the API is running."
        reset={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Welcome back"
        description="Your project tracker dashboard. Overview of your workspace."
      />

      <DashboardStats statistics={data?.statistics} />
      <DashboardSummaryBar statistics={data?.statistics} />

      <div className="space-y-4">
        <DashboardChartsHeader />
        <DashboardCharts charts={data?.charts} />
      </div>

      <RecentActivityCard activity={data?.recentActivity} />

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentProjectsCard projects={data?.recentProjects} />
        <RecentTasksCard tasks={data?.recentTasks} />
      </div>

      <UpcomingDeadlinesCard deadlines={data?.upcomingDeadlines} />
    </div>
  );
}
