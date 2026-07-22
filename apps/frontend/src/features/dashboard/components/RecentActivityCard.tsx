'use client';

import {
  Activity,
  FolderPlus,
  MessageSquare,
  Pencil,
  PlusCircle,
} from 'lucide-react';
import type { DashboardActivity, DashboardActivityType } from '@project-tracker/shared/types';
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

interface RecentActivityCardProps {
  activity?: DashboardActivity[];
  isLoading?: boolean;
}

const activityConfig: Record<
  DashboardActivityType,
  { label: string; icon: typeof Activity; color: string; bg: string }
> = {
  TASK_CREATED: {
    label: 'Task created',
    icon: PlusCircle,
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-500/10',
  },
  TASK_UPDATED: {
    label: 'Task updated',
    icon: Pencil,
    color: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-500/10',
  },
  PROJECT_CREATED: {
    label: 'Project created',
    icon: FolderPlus,
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-500/10',
  },
  COMMENT_ADDED: {
    label: 'Comment added',
    icon: MessageSquare,
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-500/10',
  },
};

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength).trim()}...`;
}

export function RecentActivityCard({ activity = [], isLoading }: RecentActivityCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="text-base">Recent Activity</CardTitle>
        <CardDescription>Latest actions across your projects</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full rounded-lg" />
            ))}
          </div>
        ) : activity.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No recent activity"
            description="Updates from your team will show up here."
            className="border-0 bg-transparent p-4"
          />
        ) : (
          <div className="space-y-4">
            {activity.map((item) => {
              const config = activityConfig[item.type];
              const Icon = config.icon;

              return (
                <div key={item.id} className="flex gap-3">
                  <div
                    className={cn(
                      'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                      config.bg,
                    )}
                  >
                    <Icon className={cn('h-4 w-4', config.color)} />
                  </div>
                  <div className="min-w-0 flex-1 border-b pb-4 last:border-b-0 last:pb-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{item.title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {config.label}
                          {item.projectName ? ` · ${item.projectName}` : ''}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {formatDate(item.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {truncateText(item.description, 100)}
                    </p>
                    <p className="mt-1 text-xs font-medium text-foreground/80">{item.userName}</p>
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
