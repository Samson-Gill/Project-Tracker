import { useQuery } from '@tanstack/react-query';
import { fetchProfile } from '@/services/auth';
import { profileQueryKey } from './queryKeys';

export function useProfile() {
  return useQuery({
    queryKey: profileQueryKey,
    queryFn: fetchProfile,
  });
}
