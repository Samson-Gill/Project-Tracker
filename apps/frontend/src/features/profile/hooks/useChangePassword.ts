import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UpdateUserInput } from '@project-tracker/shared/validators';
import { updateUser } from '@/services/users';
import { profileQueryKey } from '@/features/projects/hooks/queryKeys';

interface ChangePasswordVariables {
  id: string;
  input: Pick<UpdateUserInput, 'currentPassword' | 'newPassword'>;
}

export function useChangePassword() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Password changed successfully',
      errorMessage: 'Failed to change password',
    },
    mutationFn: ({ id, input }: ChangePasswordVariables) => updateUser(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKey });
    },
  });
}
