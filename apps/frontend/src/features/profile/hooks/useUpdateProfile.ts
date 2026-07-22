import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UpdateUserInput } from '@project-tracker/shared/validators';
import { updateUser } from '@/services/users';
import { profileQueryKey } from '@/features/projects/hooks/queryKeys';

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Profile updated successfully',
      errorMessage: 'Failed to update profile',
    },
    mutationFn: ({ id, input }: { id: string; input: UpdateUserInput }) => updateUser(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKey });
    },
  });
}
