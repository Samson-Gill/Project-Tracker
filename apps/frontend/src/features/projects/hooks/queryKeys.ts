import type { ListProjectsQueryInput } from '@project-tracker/shared/validators';

export const projectsListQueryKey = (params: ListProjectsQueryInput) =>
  ['projects', 'list', params] as const;

export const projectQueryKey = (id: string) => ['projects', id] as const;

export const projectMembersQueryKey = (id: string) => ['projects', id, 'members'] as const;

export const profileQueryKey = ['profile'] as const;

export const usersQueryKey = ['users'] as const;
