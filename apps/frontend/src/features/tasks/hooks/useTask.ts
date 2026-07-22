import { useQuery } from '@tanstack/react-query';
import { fetchTask } from '@/services/tasks';
import { taskQueryKey } from './queryKeys';

export function useTask(projectId: string, taskId: string, enabled = true) {
  return useQuery({
    queryKey: taskQueryKey(projectId, taskId),
    queryFn: () => fetchTask(projectId, taskId),
    enabled: Boolean(projectId) && Boolean(taskId) && enabled,
  });
}
