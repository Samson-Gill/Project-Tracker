'use client';

import Link from 'next/link';
import { ListTodo } from 'lucide-react';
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
} from '@/features/dashboard/constants';
import { ROUTES } from '@/constants/routes';
import type { AssignedTask } from '../hooks';

interface AssignedTasksCardProps {
  tasks?: AssignedTask[];
  isLoading?: boolean;
}

export function AssignedTasksCard({ tasks = [], isLoading }: AssignedTasksCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="text-base">Assigned Tasks</CardTitle>
        <CardDescription>Tasks currently assigned to you</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title="No tasks assigned"
            description="Tasks assigned to you will appear here."
            className="border-0 bg-transparent p-4"
          />
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <Link
                key={task.id}
                href={ROUTES.project(task.projectId)}
                className="block rounded-lg border p-3 transition-colors hover:bg-muted/40"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{task.title}</p>
                    <p className="mt-0.5 flex items-center gap-2 truncate text-xs text-muted-foreground">
                      <span
                        className="inline-block h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: task.projectColor ?? '#64748b' }}
                      />
                      {task.projectName}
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
                  {task.dueDate ? (
                    <Badge variant="outline">Due {formatDate(task.dueDate)}</Badge>
                  ) : null}
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
