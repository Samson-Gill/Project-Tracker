'use client';

import { ListTodo } from 'lucide-react';
import type { DashboardTask } from '@project-tracker/shared/types';
import { TaskPriority, TaskStatus } from '@project-tracker/shared';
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
import { formatDate } from '@/utils/formatDate';
import {
  TASK_PRIORITY_LABELS,
  TASK_PRIORITY_VARIANTS,
  TASK_STATUS_LABELS,
  TASK_STATUS_VARIANTS,
} from '../constants';

interface RecentTasksCardProps {
  tasks?: DashboardTask[];
  isLoading?: boolean;
}

export function RecentTasksCard({ tasks = [], isLoading }: RecentTasksCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="text-base">Recent Tasks</CardTitle>
        <CardDescription>Recently updated tasks across projects</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title="No tasks yet"
            description="Tasks will appear here once projects have work items."
            className="border-0 bg-transparent p-4"
          />
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="rounded-lg border p-3 transition-colors hover:bg-muted/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{task.title}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {task.projectName}
                      {task.assignedTo
                        ? ` · ${task.assignedTo.firstName} ${task.assignedTo.lastName}`
                        : ''}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatDate(task.updatedAt)}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge variant={TASK_STATUS_VARIANTS[task.status as TaskStatus]}>
                    {TASK_STATUS_LABELS[task.status as TaskStatus]}
                  </Badge>
                  <Badge variant={TASK_PRIORITY_VARIANTS[task.priority as TaskPriority]}>
                    {TASK_PRIORITY_LABELS[task.priority as TaskPriority]}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
