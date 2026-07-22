import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { SafeProject, SafeProjectMember } from '@project-tracker/shared/types';
import type { AddProjectMemberInput } from '@project-tracker/shared/validators';
import { addProjectMember } from '@/services/projects';
import { projectMembersQueryKey, projectQueryKey } from './queryKeys';

interface AddMemberVariables {
  projectId: string;
  input: AddProjectMemberInput;
  memberPreview?: SafeProjectMember;
}

export function useAddProjectMember() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      successMessage: 'Member added successfully',
      errorMessage: 'Failed to add member',
    },
    mutationFn: ({ projectId, input }: AddMemberVariables) =>
      addProjectMember(projectId, input),
    onMutate: async ({ projectId, memberPreview }) => {
      await queryClient.cancelQueries({ queryKey: projectMembersQueryKey(projectId) });

      const previousMembers = queryClient.getQueryData<SafeProjectMember[]>(
        projectMembersQueryKey(projectId),
      );
      const previousProject = queryClient.getQueryData<SafeProject>(projectQueryKey(projectId));

      if (memberPreview) {
        queryClient.setQueryData<SafeProjectMember[]>(projectMembersQueryKey(projectId), [
          ...(previousMembers ?? []),
          memberPreview,
        ]);
      }

      if (previousProject) {
        queryClient.setQueryData<SafeProject>(projectQueryKey(projectId), {
          ...previousProject,
          memberCount: previousProject.memberCount + 1,
          members: [...(previousProject.members ?? []), memberPreview!].filter(Boolean),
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
