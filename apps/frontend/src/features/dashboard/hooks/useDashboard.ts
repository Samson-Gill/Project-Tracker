import { useQuery } from '@tanstack/react-query';
import { fetchDashboard } from '@/services/dashboard';

export const dashboardQueryKey = ['dashboard'] as const;

export function useDashboard() {
  return useQuery({
    queryKey: dashboardQueryKey,
    queryFn: fetchDashboard,
  });
}
