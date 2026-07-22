import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { SafeProject, SafeProjectMember } from '@project-tracker/shared/types';
import { removeProjectMember } from '@/services/projects';
import { projectMembersQueryKey, projectQueryKey } from './queryKeys';

interface RemoveMemberVariables {
  projectId: string;
  userId: string;
}

export function useRemoveProjectMember() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Member removed successfully',
      errorMessage: 'Failed to remove member',
    },
    mutationFn: ({ projectId, userId }: RemoveMemberVariables) =>
      removeProjectMember(projectId, userId),
    onMutate: async ({ projectId, userId }) => {
      await queryClient.cancelQueries({ queryKey: projectMembersQueryKey(projectId) });

      const previousMembers = queryClient.getQueryData<SafeProjectMember[]>(
        projectMembersQueryKey(projectId),
      );
      const previousProject = queryClient.getQueryData<SafeProject>(projectQueryKey(projectId));

      queryClient.setQueryData<SafeProjectMember[]>(
        projectMembersQueryKey(projectId),
        (previousMembers ?? []).filter((member) => member.userId !== userId),
      );

      if (previousProject) {
        queryClient.setQueryData<SafeProject>(projectQueryKey(projectId), {
          ...previousProject,
          memberCount: Math.max(0, previousProject.memberCount - 1),
          members: (previousProject.members ?? []).filter((member) => member.userId !== userId),
        });
      }

      return { previousMembers, previousProject };
    },
    onError: (_error, { projectId }, context) => {
      if (context?.previousMembers) {
        queryClient.setQueryData(projectMembersQueryKey(projectId), context.previousMembers);
      }

      if (context?.previousProject) {
        queryClient.setQueryData(projectQueryKey(projectId), context.previousProject);
      }
    },
    onSettled: (_data, _error, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: projectMembersQueryKey(projectId) });
      queryClient.invalidateQueries({ queryKey: projectQueryKey(projectId) });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}
