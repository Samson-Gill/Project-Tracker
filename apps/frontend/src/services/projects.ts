import type {
  PaginatedResponse,
  SafeProject,
  SafeProjectMember,
} from '@project-tracker/shared/types';
import type {
  AddProjectMemberInput,
  CreateProjectInput,
  ListProjectsQueryInput,
  UpdateProjectInput,
} from '@project-tracker/shared/validators';
import { API_VERSION } from '@project-tracker/shared/constants';
import { apiDelete, apiGet, apiPost, apiPut } from './api';

const API_BASE = `/api/${API_VERSION}/projects`;

export async function fetchProjects(
  params: ListProjectsQueryInput,
): Promise<PaginatedResponse<SafeProject>> {
  return apiGet<PaginatedResponse<SafeProject>>(API_BASE, { params });
}

export async function fetchProject(id: string): Promise<SafeProject> {
  return apiGet<SafeProject>(`${API_BASE}/${id}`);
}

export async function createProject(input: CreateProjectInput): Promise<SafeProject> {
  return apiPost<SafeProject>(API_BASE, input);
}

export async function updateProject(id: string, input: UpdateProjectInput): Promise<SafeProject> {
  return apiPut<SafeProject>(`${API_BASE}/${id}`, input);
}

export async function deleteProject(id: string): Promise<void> {
  return apiDelete(`${API_BASE}/${id}`);
}

export async function fetchProjectMembers(projectId: string): Promise<SafeProjectMember[]> {
  return apiGet<SafeProjectMember[]>(`${API_BASE}/${projectId}/members`);
}

export async function addProjectMember(
  projectId: string,
  input: AddProjectMemberInput,
): Promise<SafeProjectMember> {
  return apiPost<SafeProjectMember>(`${API_BASE}/${projectId}/members`, input);
}

export async function removeProjectMember(projectId: string, userId: string): Promise<void> {
  return apiDelete(`${API_BASE}/${projectId}/members/${userId}`);
}
