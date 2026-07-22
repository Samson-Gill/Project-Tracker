import type { SafeProjectMember } from '@project-tracker/shared/types';
import type { SafeTaskAssignee } from '@project-tracker/shared/types';

export function formatAssigneeName(
  assignee: SafeTaskAssignee | SafeProjectMember | null | undefined,
): string {
  if (!assignee) return 'Unassigned';
  return `${assignee.firstName} ${assignee.lastName}`;
}

export function memberToAssignee(member: SafeProjectMember): SafeTaskAssignee {
  return {
    id: member.userId,
    firstName: member.firstName,
    lastName: member.lastName,
    email: member.email,
    avatar: member.avatar,
  };
}
