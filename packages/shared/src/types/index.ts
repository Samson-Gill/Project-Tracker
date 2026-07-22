export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  details?: Record<string, string[] | string | undefined>;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface HealthCheckResponse {
  status: 'ok' | 'degraded' | 'error';
  timestamp: string;
  uptime: number;
  database: 'connected' | 'disconnected';
}

export interface SafeUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar: string | null;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
}

export interface AuthResponse {
  user: SafeUser;
  accessToken: string;
}

export interface SafeProjectMember {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar: string | null;
  joinedAt: string;
}

export interface SafeProject {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  status: string;
  startDate: string | null;
  endDate: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  progress: number;
  taskCount: number;
  memberCount: number;
  members?: SafeProjectMember[];
}

export interface SafeTaskAssignee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar: string | null;
}

export interface SafeTask {
  id: string;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  dueDate: string | null;
  projectId: string;
  assignedTo: SafeTaskAssignee | null;
  createdAt: string;
  updatedAt: string;
}

export interface SafeCommentAuthor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar: string | null;
}

export interface SafeComment {
  id: string;
  message: string;
  taskId: string;
  author: SafeCommentAuthor;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStatistics {
  totalProjects: number;
  activeProjects: number;
  totalTasks: number;
  tasksInProgress: number;
  completedTasks: number;
  overdueTasks: number;
  teamMembers: number;
}

export interface DashboardTask extends SafeTask {
  projectName: string;
  projectColor: string | null;
}

export interface DashboardDeadline {
  id: string;
  title: string;
  dueDate: string;
  status: string;
  priority: string;
  projectId: string;
  projectName: string;
  projectColor: string | null;
}

export type DashboardActivityType =
  | 'TASK_CREATED'
  | 'TASK_UPDATED'
  | 'PROJECT_CREATED'
  | 'COMMENT_ADDED';

export interface DashboardActivity {
  id: string;
  type: DashboardActivityType;
  title: string;
  description: string;
  entityId: string;
  projectId?: string;
  projectName?: string;
  userName: string;
  createdAt: string;
}

export interface DashboardChartItem {
  key: string;
  label: string;
  value: number;
  color: string;
}

export interface DashboardMonthlyCompleted {
  month: string;
  count: number;
}

export interface DashboardCharts {
  projectCompletion: DashboardChartItem[];
  taskStatus: DashboardChartItem[];
  priority: DashboardChartItem[];
  monthlyCompletedTasks: DashboardMonthlyCompleted[];
}

export interface DashboardResponse {
  statistics: DashboardStatistics;
  charts: DashboardCharts;
  recentProjects: SafeProject[];
  recentTasks: DashboardTask[];
  upcomingDeadlines: DashboardDeadline[];
  recentActivity: DashboardActivity[];
}
