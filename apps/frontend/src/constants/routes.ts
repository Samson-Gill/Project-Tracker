export const ROUTES = {
  login: '/login',
  dashboard: '/',
  projects: '/projects',
  project: (id: string) => `/projects/${id}`,
  profile: '/profile',
  settings: '/settings',
} as const;
