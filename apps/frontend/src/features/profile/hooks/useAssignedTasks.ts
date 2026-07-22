import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import type { SafeProject, SafeTask } from '@project-tracker/shared/types';
import { fetchTasks } from '@/services/tasks';
import { tasksListQueryKey } from '@/features/tasks/hooks/queryKeys';

export interface AssignedTask extends SafeTask {
  projectName: string;
  projectColor: string | null;
}

const ASSIGNED_TASKS_QUERY = {
  page: 1,
  limit: 50,
  sortBy: 'updatedAt' as const,
  sortOrder: 'desc' as const,
};

export function useAssignedTasks(
  userId: string | undefined,
  projects: SafeProject[] | undefined,
) {
  const projectIds = useMemo(() => projects?.map((project) => project.id) ?? [], [projects]);

  const queries = useQueries({
    queries: projectIds.map((projectId) => ({
      queryKey: tasksListQueryKey(projectId, {
        ...ASSIGNED_TASKS_QUERY,
        assignedToId: userId,
      }),
      queryFn: () =>
        fetchTasks(projectId, {
          ...ASSIGNED_TASKS_QUERY,
          assignedToId: userId!,
        }),
      enabled: Boolean(userId && projectId),
    })),
  });

  const projectMap = useMemo(
    () => new Map(projects?.map((project) => [project.id, project]) ?? []),
    [projects],
  );

  const tasks = useMemo((): AssignedTask[] => {
    const combined: AssignedTask[] = [];

    queries.forEach((query, index) => {
      const projectId = projectIds[index];
      const project = projectMap.get(projectId);

      query.data?.items.forEach((task) => {
        combined.push({
          ...task,
          projectName: project?.name ?? 'Unknown project',
          projectColor: project?.color ?? null,
        });
      });
    });

    return combined.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }, [queries, projectIds, projectMap]);

  return {
    tasks,
    isLoading: queries.some((query) => query.isLoading),
    isError: queries.some((query) => query.isError),
  };
}
