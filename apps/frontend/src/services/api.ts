import axios, { type AxiosRequestConfig } from 'axios';
import type { ApiResponse } from '@project-tracker/shared/types';
import { API_VERSION } from '@project-tracker/shared/constants';
import { clearAccessToken, getAccessToken, setAccessToken } from '@/store/authStore';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

let refreshPromise: Promise<string | null> | null = null;

export async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = apiClient
      .post<ApiResponse<{ accessToken: string }>>(`/api/${API_VERSION}/auth/refresh`)
      .then((response) => {
        const token = response.data.data?.accessToken ?? null;

        if (token) {
          setAccessToken(token);
        }

        return token;
      })
      .catch(() => {
        clearAccessToken();
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

function isAuthRequest(url: string | undefined): boolean {
  return Boolean(url?.includes(`/api/${API_VERSION}/auth/`));
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthRequest(originalRequest.url)
    ) {
      originalRequest._retry = true;

      const token = await refreshAccessToken();

      if (token) {
        originalRequest.headers = {
          ...originalRequest.headers,
          Authorization: `Bearer ${token}`,
        };

        return apiClient(originalRequest);
      }
    }

    return Promise.reject(error);
  },
);

function unwrapResponse<T>(response: { data: ApiResponse<T> }): T {
  if (!response.data.success || response.data.data === undefined) {
    throw new Error(response.data.error ?? 'Request failed');
  }

  return response.data.data;
}

export async function apiGet<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const response = await apiClient.get<ApiResponse<T>>(url, config);
  return unwrapResponse(response);
}

export async function apiPost<T>(url: string, body?: unknown): Promise<T> {
  const response = await apiClient.post<ApiResponse<T>>(url, body);
  return unwrapResponse(response);
}

export async function apiPut<T>(url: string, body?: unknown): Promise<T> {
  const response = await apiClient.put<ApiResponse<T>>(url, body);
  return unwrapResponse(response);
}

export async function apiPatch<T>(url: string, body?: unknown): Promise<T> {
  const response = await apiClient.patch<ApiResponse<T>>(url, body);
  return unwrapResponse(response);
}

export async function apiDelete(url: string): Promise<void> {
  const response = await apiClient.delete<ApiResponse<unknown>>(url);

  if (!response.data.success) {
    throw new Error(response.data.error ?? 'Request failed');
  }
}
