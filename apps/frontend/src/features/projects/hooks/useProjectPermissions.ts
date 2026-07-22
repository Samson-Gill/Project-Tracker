import { useMemo } from 'react';
import { UserRole } from '@project-tracker/shared';
import type { SafeProject } from '@project-tracker/shared/types';
import { useProfile } from './useProfile';

export function useProjectPermissions(project?: SafeProject) {
  const { data: profile } = useProfile();

  return useMemo(() => {
    if (!profile || !project) {
      return { canView: false, canManage: false, canManageTasks: false, isCreator: false };
    }

    const isAdmin = profile.role === UserRole.ADMIN;
    const isCreator = project.createdById === profile.id;
    const isMember = project.members?.some((member) => member.userId === profile.id) ?? false;

    return {
      canView: isAdmin || isCreator || isMember,
      canManage: isAdmin || isCreator,
      canManageTasks: isAdmin || isCreator || isMember,
      isCreator,
    };
  }, [profile, project]);
}
