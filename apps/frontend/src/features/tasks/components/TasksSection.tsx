'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus, ListTodo } from 'lucide-react';
import { TaskPriority, TaskStatus } from '@project-tracker/shared';
import { listTasksQuerySchema, type ListTasksQueryInput } from '@project-tracker/shared/validators';
import type { SafeProjectMember, SafeTask } from '@project-tracker/shared/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/shared';
import { TableSkeleton } from '@/components/shared/PageSkeleton';
import { useDebounce, useListQueryParams } from '@/hooks';
import { Pagination } from '@/features/projects/components/Pagination';
import { useProjectMembers } from '@/features/projects/hooks';
import { DEFAULT_TASKS_PAGE_SIZE } from '../constants';
import { useTasks } from '../hooks';
import { CreateTaskDialog } from './CreateTaskDialog';
import { DeleteTaskDialog } from './DeleteTaskDialog';
import { EditTaskDialog } from './EditTaskDialog';
import { TaskDetailDialog } from './TaskDetailDialog';
import { TaskFilters } from './TaskFilters';
import { TasksTable } from './TasksTable';

interface TasksSectionProps {
  projectId: string;
  canManage: boolean;
  members?: SafeProjectMember[];
}

const TASK_LIST_DEFAULTS = {
  page: 1,
  limit: DEFAULT_TASKS_PAGE_SIZE,
  sortBy: 'createdAt' as const,
  sortOrder: 'desc' as const,
};

export function TasksSection({ projectId, canManage, members: membersProp }: TasksSectionProps) {
  const { data: fetchedMembers } = useProjectMembers(projectId);
  const members = membersProp ?? fetchedMembers ?? [];

  const { params, setParams, clearParams } = useListQueryParams({
    schema: listTasksQuerySchema,
    defaults: TASK_LIST_DEFAULTS,
  });
  const [searchInput, setSearchInput] = useState(String(params.search ?? ''));
  const [viewingTask, setViewingTask] = useState<SafeTask | null>(null);
  const [editingTask, setEditingTask] = useState<SafeTask | null>(null);
  const [deletingTask, setDeletingTask] = useState<SafeTask | null>(null);

  const debouncedSearch = useDebounce(searchInput);

  useEffect(() => {
    setSearchInput(String(params.search ?? ''));
  }, [params.search]);

  useEffect(() => {
    if ((params.search ?? '') !== debouncedSearch) {
      setParams({ search: debouncedSearch || undefined }, { resetPage: true });
    }
  }, [debouncedSearch, params.search, setParams]);

  const status = (params.status as TaskStatus | undefined) ?? 'ALL';
  const priority = (params.priority as TaskPriority | undefined) ?? 'ALL';
  const assignedToId = params.unassigned ? 'UNASSIGNED' : (params.assignedToId ?? 'ALL');

  const queryParams = useMemo<ListTasksQueryInput>(
    () => ({
      page: params.page ?? TASK_LIST_DEFAULTS.page,
      limit: params.limit ?? TASK_LIST_DEFAULTS.limit,
      search: params.search || undefined,
      status: params.status,
      priority: params.priority,
      assignedToId: params.unassigned ? undefined : params.assignedToId,
      unassigned: params.unassigned || undefined,
      overdue: params.overdue || undefined,
      dueDateFrom: params.dueDateFrom,
      dueDateTo: params.dueDateTo,
      sortBy: params.sortBy ?? TASK_LIST_DEFAULTS.sortBy,
      sortOrder: params.sortOrder ?? TASK_LIST_DEFAULTS.sortOrder,
    }),
    [params],
  );

  const { data, isLoading, isFetching } = useTasks(projectId, queryParams);

  const tasks = data?.items ?? [];
  const isEmpty = !isLoading && tasks.length === 0;
  const hasActiveFilters =
    searchInput.length > 0 ||
    status !== 'ALL' ||
    priority !== 'ALL' ||
    assignedToId !== 'ALL' ||
    Boolean(params.overdue);

  const handleClearFilters = () => {
    setSearchInput('');
    clearParams(['search', 'status', 'priority', 'assignedToId', 'unassigned', 'overdue']);
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-base">Tasks</CardTitle>
          <CardDescription>
            {data?.total ?? 0} task{(data?.total ?? 0) === 1 ? '' : 's'} in this project
          </CardDescription>
        </div>
        {canManage && (
          <CreateTaskDialog
            projectId={projectId}
            members={members}
            trigger={
              <Button size="sm" className="shrink-0">
                <Plus className="h-4 w-4" />
                New Task
              </Button>
            }
            onSuccess={(taskId) => {
              const created = tasks.find((task) => task.id === taskId);
              if (created) {
                setViewingTask(created);
              }
            }}
          />
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        <TaskFilters
          search={searchInput}
          status={status}
          priority={priority}
          assignedToId={assignedToId}
          overdue={Boolean(params.overdue)}
          sortBy={params.sortBy ?? TASK_LIST_DEFAULTS.sortBy}
          sortOrder={params.sortOrder ?? TASK_LIST_DEFAULTS.sortOrder}
          members={members}
          onSearchChange={setSearchInput}
          onStatusChange={(value) => {
            setParams({ status: value === 'ALL' ? undefined : value }, { resetPage: true });
          }}
          onPriorityChange={(value) => {
            setParams({ priority: value === 'ALL' ? undefined : value }, { resetPage: true });
          }}
          onAssignedToChange={(value) => {
            if (value === 'ALL') {
              setParams({ assignedToId: undefined, unassigned: undefined }, { resetPage: true });
              return;
            }

            if (value === 'UNASSIGNED') {
              setParams({ assignedToId: undefined, unassigned: true }, { resetPage: true });
              return;
            }

            setParams({ assignedToId: value, unassigned: undefined }, { resetPage: true });
          }}
          onOverdueChange={(value) => {
            setParams({ overdue: value || undefined }, { resetPage: true });
          }}
          onSortByChange={(value) => setParams({ sortBy: value })}
          onSortOrderChange={(value) => setParams({ sortOrder: value })}
          onClear={handleClearFilters}
        />

        {isLoading ? (
          <TableSkeleton rows={5} />
        ) : isEmpty ? (
          <EmptyState
            icon={ListTodo}
            title={hasActiveFilters ? 'No tasks found' : 'No tasks yet'}
            description={
              hasActiveFilters
                ? 'Try adjusting your search or filters.'
                : canManage
                  ? 'Create your first task using the button above.'
                  : 'No tasks have been added to this project yet.'
            }
          />
        ) : (
          <>
            <TasksTable
              projectId={projectId}
              tasks={tasks}
              members={members}
              canManage={canManage}
              onView={setViewingTask}
              onEdit={canManage ? setEditingTask : undefined}
              onDelete={canManage ? setDeletingTask : undefined}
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
      </CardContent>

      <TaskDetailDialog
        projectId={projectId}
        task={viewingTask}
        members={members}
        canManage={canManage}
        open={Boolean(viewingTask)}
        onOpenChange={(open) => !open && setViewingTask(null)}
        onEdit={canManage ? setEditingTask : undefined}
        onDelete={canManage ? setDeletingTask : undefined}
      />

      {editingTask && (
        <EditTaskDialog
          projectId={projectId}
          task={editingTask}
          members={members}
          open={Boolean(editingTask)}
          onOpenChange={(open) => !open && setEditingTask(null)}
        />
      )}

      {deletingTask && (
        <DeleteTaskDialog
          projectId={projectId}
          taskId={deletingTask.id}
          taskTitle={deletingTask.title}
          open={Boolean(deletingTask)}
          onOpenChange={(open) => !open && setDeletingTask(null)}
          onDeleted={() => {
            if (viewingTask?.id === deletingTask.id) {
              setViewingTask(null);
            }
          }}
        />
      )}
    </Card>
  );
}
