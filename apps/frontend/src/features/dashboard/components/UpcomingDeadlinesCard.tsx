'use client';

import { CalendarClock } from 'lucide-react';
import type { DashboardDeadline } from '@project-tracker/shared/types';
import { TaskPriority } from '@project-tracker/shared';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/shared';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatDate } from '@/utils/formatDate';
import { TASK_PRIORITY_LABELS, TASK_PRIORITY_VARIANTS } from '../constants';

interface UpcomingDeadlinesCardProps {
  deadlines?: DashboardDeadline[];
  isLoading?: boolean;
}

function isOverdue(dueDate: string): boolean {
  return new Date(dueDate) < new Date();
}

export function UpcomingDeadlinesCard({
  deadlines = [],
  isLoading,
}: UpcomingDeadlinesCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="text-base">Upcoming Deadlines</CardTitle>
        <CardDescription>Tasks due soon that need attention</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : deadlines.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No upcoming deadlines"
            description="You're all caught up. No open tasks with due dates."
            className="border-0 bg-transparent p-4"
          />
        ) : (
          <div className="space-y-3">
            {deadlines.map((deadline) => {
              const overdue = isOverdue(deadline.dueDate);

              return (
                <div
                  key={deadline.id}
                  className={cn(
                    'rounded-lg border p-3 transition-colors hover:bg-muted/40',
                    overdue && 'border-destructive/30 bg-destructive/5',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{deadline.title}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {deadline.projectName}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p
                        className={cn(
                          'text-xs font-medium',
                          overdue ? 'text-destructive' : 'text-muted-foreground',
                        )}
                      >
                        {formatDate(deadline.dueDate)}
                      </p>
                      {overdue && (
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-destructive">
                          Overdue
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-2">
                    <Badge variant={TASK_PRIORITY_VARIANTS[deadline.priority as TaskPriority]}>
                      {TASK_PRIORITY_LABELS[deadline.priority as TaskPriority]}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
