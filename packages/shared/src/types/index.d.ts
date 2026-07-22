export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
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
    status: 'ok' | 'error';
    timestamp: string;
    uptime: number;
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
//# sourceMappingURL=index.d.ts.map