import { useQuery } from '@tanstack/react-query';
import type { ListTasksQueryInput } from '@project-tracker/shared/validators';
import { fetchTasks } from '@/services/tasks';
import { tasksListQueryKey } from './queryKeys';

export function useTasks(projectId: string, params: ListTasksQueryInput) {
  return useQuery({
    queryKey: tasksListQueryKey(projectId, params),
    queryFn: () => fetchTasks(projectId, params),
    enabled: Boolean(projectId),
    placeholderData: (previousData) => previousData,
  });
}
