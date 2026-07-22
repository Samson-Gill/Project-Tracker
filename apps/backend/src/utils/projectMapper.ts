import type { ProjectMember, ProjectStatus, TaskStatus, User } from '@prisma/client';
import type { SafeProject, SafeProjectMember } from '@project-tracker/shared/types';

type ProjectMemberWithUser = ProjectMember & {
  user: Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'avatar'>;
};

export type ProjectWithRelations = {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  status: ProjectStatus;
  startDate: Date | null;
  endDate: Date | null;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
  members: ProjectMemberWithUser[];
  tasks: { status: TaskStatus }[];
};

export function calculateProjectProgress(tasks: { status: TaskStatus }[]): number {
  if (tasks.length === 0) {
    return 0;
  }

  const completedCount = tasks.filter((task) => task.status === 'DONE').length;
  return Math.round((completedCount / tasks.length) * 100);
}

export function toSafeProjectMember(member: ProjectMemberWithUser): SafeProjectMember {
  return {
    id: member.id,
    userId: member.userId,
    firstName: member.user.firstName,
    lastName: member.user.lastName,
    email: member.user.email,
    avatar: member.user.avatar,
    joinedAt: member.joinedAt.toISOString(),
  };
}

export function toSafeProject(project: ProjectWithRelations, includeMembers = false): SafeProject {
  const result: SafeProject = {
    id: project.id,
    name: project.name,
    description: project.description,
    color: project.color,
    status: project.status,
    startDate: project.startDate?.toISOString() ?? null,
    endDate: project.endDate?.toISOString() ?? null,
    createdById: project.createdById,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
    progress: calculateProjectProgress(project.tasks),
    taskCount: project.tasks.length,
    memberCount: project.members.length,
  };

  if (includeMembers) {
    result.members = project.members.map(toSafeProjectMember);
  }

  return result;
}
