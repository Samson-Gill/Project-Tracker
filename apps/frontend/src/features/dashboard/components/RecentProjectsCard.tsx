'use client';

import Link from 'next/link';
import { ArrowRight, FolderKanban } from 'lucide-react';
import type { SafeProject } from '@project-tracker/shared/types';
import { ProjectStatus } from '@project-tracker/shared';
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
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_VARIANTS } from '../constants';

interface RecentProjectsCardProps {
  projects?: SafeProject[];
  isLoading?: boolean;
}

export function RecentProjectsCard({ projects = [], isLoading }: RecentProjectsCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle className="text-base">Recent Projects</CardTitle>
          <CardDescription>Latest updates across your workspace</CardDescription>
        </div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </CardHeader>
      <CardContent className="flex-1">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            description="Create a project to start tracking work."
            className="border-0 bg-transparent p-4"
          />
        ) : (
          <div className="space-y-3">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="flex items-center justify-between gap-4 rounded-lg border p-3 transition-colors hover:bg-muted/40"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: project.color ?? '#64748b' }}
                  />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{project.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {project.taskCount} tasks · {project.progress}% complete
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Badge variant={PROJECT_STATUS_VARIANTS[project.status as ProjectStatus]}>
                    {PROJECT_STATUS_LABELS[project.status as ProjectStatus]}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(project.updatedAt)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
