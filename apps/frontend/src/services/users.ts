import type { PaginatedResponse, SafeUser } from '@project-tracker/shared/types';
import type { UpdateUserInput } from '@project-tracker/shared/validators';
import { API_VERSION } from '@project-tracker/shared/constants';
import { apiGet, apiPut } from './api';

const API_BASE = `/api/${API_VERSION}/users`;

export async function updateUser(id: string, input: UpdateUserInput): Promise<SafeUser> {
  return apiPut<SafeUser>(`${API_BASE}/${id}`, input);
}

export async function fetchUsers(params?: {
  page?: number;
  limit?: number;
  search?: string;
  role?: 'ADMIN' | 'MEMBER';
  isActive?: boolean;
  sortBy?: 'firstName' | 'lastName' | 'email' | 'role' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}): Promise<PaginatedResponse<SafeUser>> {
  return apiGet<PaginatedResponse<SafeUser>>(API_BASE, { params });
}
