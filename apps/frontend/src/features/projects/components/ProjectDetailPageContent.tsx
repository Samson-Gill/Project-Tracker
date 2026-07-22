'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PageHeader } from '@/components/layout';
import { ErrorFallback } from '@/components/shared';
import { FormSkeleton } from '@/components/shared/PageSkeleton';
import { ROUTES } from '@/constants/routes';
import { formatDate } from '@/utils/formatDate';
import { useBreadcrumbStore } from '@/store/breadcrumbStore';
import { useProject, useProjectPermissions } from '../hooks';
import { DeleteProjectDialog } from './DeleteProjectDialog';
import { EditProjectDialog } from './EditProjectDialog';
import { ProjectMembersCard } from './ProjectMembersCard';
import { ProjectProgressBar } from './ProjectProgressBar';
import { ProjectStatusBadge } from './ProjectStatusBadge';
import { TasksSection } from '@/features/tasks/components/TasksSection';

interface ProjectDetailPageContentProps {
  projectId: string;
}

export function ProjectDetailPageContent({ projectId }: ProjectDetailPageContentProps) {
  const { data: project, isLoading, isError, refetch } = useProject(projectId);
  const { canManage, canManageTasks } = useProjectPermissions(project);
  const setOverride = useBreadcrumbStore((state) => state.setOverride);
  const clearOverride = useBreadcrumbStore((state) => state.clearOverride);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    if (project?.name) {
      setOverride(projectId, project.name);
    }

    return () => clearOverride(projectId);
  }, [project?.name, projectId, setOverride, clearOverride]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <FormSkeleton />
      </div>
    );
  }

  if (isError || !project) {
    return (
      <ErrorFallback
        title="Project not found"
        message="This project doesn't exist or you don't have permission to view it."
        reset={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href={ROUTES.projects}>
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>
        </Button>
      </div>

      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: project.color ?? '#64748b' }}
            />
            {project.name}
          </div>
        }
        description={project.description ?? 'No description provided.'}
        actions={
          canManage ? (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setEditOpen(true)}>
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
              <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </div>
          ) : undefined
        }
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Status</CardDescription>
            <CardTitle className="text-base">
              <ProjectStatusBadge status={project.status} />
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Progress</CardDescription>
            <CardTitle className="text-base font-normal">
              <ProjectProgressBar value={project.progress} />
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Tasks</CardDescription>
            <CardTitle className="text-2xl">{project.taskCount}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Project Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Start date</span>
              <span>{project.startDate ? formatDate(project.startDate) : '—'}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">End date</span>
              <span>{project.endDate ? formatDate(project.endDate) : '—'}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Created</span>
              <span>{formatDate(project.createdAt)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Last updated</span>
              <span>{formatDate(project.updatedAt)}</span>
            </div>
          </CardContent>
        </Card>

        <ProjectMembersCard project={project} canManage={canManage} />
      </div>

      <TasksSection
        projectId={projectId}
        canManage={canManageTasks}
        members={project.members}
      />

      <EditProjectDialog project={project} open={editOpen} onOpenChange={setEditOpen} />

      <DeleteProjectDialog
        projectId={project.id}
        projectName={project.name}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        redirectOnDelete
      />
    </div>
  );
}
