import type { DashboardResponse } from '@project-tracker/shared/types';
import { API_VERSION } from '@project-tracker/shared/constants';
import { apiGet } from './api';

const API_BASE = `/api/${API_VERSION}`;

export async function fetchDashboard(): Promise<DashboardResponse> {
  return apiGet<DashboardResponse>(`${API_BASE}/dashboard`);
}
