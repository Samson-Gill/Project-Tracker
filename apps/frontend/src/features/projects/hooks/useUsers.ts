import { useQuery } from '@tanstack/react-query';
import { UserRole } from '@project-tracker/shared';
import { fetchUsers } from '@/services/users';
import { usersQueryKey } from './queryKeys';
import { useProfile } from './useProfile';

export function useUsers(enabled = true) {
  return useQuery({
    queryKey: usersQueryKey,
    queryFn: () => fetchUsers({ page: 1, limit: 100 }),
    enabled,
  });
}

export function useIsAdmin() {
  const { data: profile } = useProfile();
  return profile?.role === UserRole.ADMIN;
}
