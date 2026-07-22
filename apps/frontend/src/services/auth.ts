import type { AuthResponse, SafeUser } from '@project-tracker/shared/types';
import { API_VERSION } from '@project-tracker/shared/constants';
import type { LoginInput } from '@project-tracker/shared/validators';
import { apiClient, apiGet, refreshAccessToken } from './api';
import { clearAccessToken, setAccessToken } from '@/store/authStore';

const API_BASE = `/api/${API_VERSION}`;

export async function login(input: LoginInput): Promise<AuthResponse> {
  const response = await apiClient.post<{ success: boolean; data: AuthResponse }>(
    `${API_BASE}/auth/login`,
    input,
  );

  if (!response.data.success || !response.data.data) {
    throw new Error('Login failed');
  }

  setAccessToken(response.data.data.accessToken);

  return response.data.data;
}

export async function logout(): Promise<void> {
  try {
    await apiClient.post(`${API_BASE}/auth/logout`);
  } finally {
    clearAccessToken();
  }
}

export async function refreshSession(): Promise<string | null> {
  return refreshAccessToken();
}

export async function fetchProfile(): Promise<SafeUser> {
  return apiGet<SafeUser>(`${API_BASE}/auth/profile`);
}
