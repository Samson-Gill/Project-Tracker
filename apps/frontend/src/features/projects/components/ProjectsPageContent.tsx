'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, FolderKanban } from 'lucide-react';
import { ProjectStatus } from '@project-tracker/shared';
import { listProjectsQuerySchema, type ListProjectsQueryInput } from '@project-tracker/shared/validators';
import type { SafeProject } from '@project-tracker/shared/types';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout';
import { EmptyState, ErrorFallback } from '@/components/shared';
import { TableSkeleton } from '@/components/shared/PageSkeleton';
import { useDebounce, useListQueryParams } from '@/hooks';
import { ROUTES } from '@/constants/routes';
import { UserRole } from '@project-tracker/shared';
import { DEFAULT_PROJECTS_PAGE_SIZE } from '../constants';
import { useProfile, useProjects } from '../hooks';
import { CreateProjectDialog } from './CreateProjectDialog';
import { DeleteProjectDialog } from './DeleteProjectDialog';
import { EditProjectDialog } from './EditProjectDialog';
import { Pagination } from './Pagination';
import { ProjectFilters } from './ProjectFilters';
import { ProjectsTable } from './ProjectsTable';

const PROJECT_LIST_DEFAULTS = {
  page: 1,
  limit: DEFAULT_PROJECTS_PAGE_SIZE,
  sortBy: 'createdAt' as const,
  sortOrder: 'desc' as const,
};

export function ProjectsPageContent() {
  const router = useRouter();
  const { data: profile } = useProfile();
  const { params, setParams, clearParams } = useListQueryParams({
    schema: listProjectsQuerySchema,
    defaults: PROJECT_LIST_DEFAULTS,
  });
  const [searchInput, setSearchInput] = useState(String(params.search ?? ''));
  const [editingProject, setEditingProject] = useState<SafeProject | null>(null);
  const [deletingProject, setDeletingProject] = useState<SafeProject | null>(null);

  const debouncedSearch = useDebounce(searchInput);

  useEffect(() => {
    setSearchInput(String(params.search ?? ''));
  }, [params.search]);

  useEffect(() => {
    if ((params.search ?? '') !== debouncedSearch) {
      setParams({ search: debouncedSearch || undefined }, { resetPage: true });
    }
  }, [debouncedSearch, params.search, setParams]);

  const status = (params.status as ProjectStatus | undefined) ?? 'ALL';

  const queryParams = useMemo<ListProjectsQueryInput>(
    () => ({
      page: params.page ?? PROJECT_LIST_DEFAULTS.page,
      limit: params.limit ?? PROJECT_LIST_DEFAULTS.limit,
      search: params.search || undefined,
      status: params.status,
      sortBy: params.sortBy ?? PROJECT_LIST_DEFAULTS.sortBy,
      sortOrder: params.sortOrder ?? PROJECT_LIST_DEFAULTS.sortOrder,
    }),
    [params],
  );

  const { data, isLoading, isError, refetch, isFetching } = useProjects(queryParams);

  const canManageProject = (project: SafeProject) => {
    if (!profile) return false;
    return profile.role === UserRole.ADMIN || project.createdById === profile.id;
  };

  const handleClearFilters = () => {
    setSearchInput('');
    clearParams(['search', 'status']);
  };

  if (isError) {
    return (
      <ErrorFallback
        title="Unable to load projects"
        message="We couldn't fetch your projects. Make sure you're signed in and the API is running."
        reset={() => refetch()}
      />
    );
  }

  const projects = data?.items ?? [];
  const isEmpty = !isLoading && projects.length === 0;
  const hasActiveFilters = searchInput.length > 0 || status !== 'ALL';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Manage and track all your projects."
        actions={
          <CreateProjectDialog
            trigger={
              <Button>
                <Plus className="h-4 w-4" />
                New Project
              </Button>
            }
            onSuccess={(projectId) => router.push(ROUTES.project(projectId))}
          />
        }
      />

      <ProjectFilters
        search={searchInput}
        status={status}
        sortBy={params.sortBy ?? PROJECT_LIST_DEFAULTS.sortBy}
        sortOrder={params.sortOrder ?? PROJECT_LIST_DEFAULTS.sortOrder}
        onSearchChange={setSearchInput}
        onStatusChange={(value) => {
          setParams({ status: value === 'ALL' ? undefined : value }, { resetPage: true });
        }}
        onSortByChange={(value) => setParams({ sortBy: value })}
        onSortOrderChange={(value) => setParams({ sortOrder: value })}
        onClear={handleClearFilters}
      />

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : isEmpty ? (
        <EmptyState
          icon={FolderKanban}
          title={hasActiveFilters ? 'No projects found' : 'No projects yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search or filters.'
              : 'Create your first project using the button above.'
          }
        />
      ) : (
        <>
          <ProjectsTable
            projects={projects}
            canManage={canManageProject}
            onEdit={setEditingProject}
            onDelete={setDeletingProject}
          />
          <Pagination
            page={data?.page ?? 1}
            totalPages={data?.totalPages ?? 1}
            total={data?.total ?? 0}
            onPageChange={(page) => setParams({ page })}
          />
        </>
      )}

      {isFetching && !isLoading && (
        <p className="text-center text-xs text-muted-foreground">Updating...</p>
      )}

      {editingProject && (
        <EditProjectDialog
          project={editingProject}
          open={Boolean(editingProject)}
          onOpenChange={(open) => !open && setEditingProject(null)}
        />
      )}

      {deletingProject && (
        <DeleteProjectDialog
          projectId={deletingProject.id}
          projectName={deletingProject.name}
          open={Boolean(deletingProject)}
          onOpenChange={(open) => !open && setDeletingProject(null)}
        />
      )}
    </div>
  );
}
