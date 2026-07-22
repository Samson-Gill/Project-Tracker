export const E2E_PASSWORD = 'Password123!';

export const seededUser = {
  email: 'admin@projecttracker.com',
  password: E2E_PASSWORD,
  firstName: 'Alex',
  lastName: 'Admin',
};

export function uniqueEmail(prefix = 'e2e'): string {
  return `${prefix}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@example.com`;
}

export function uniqueProjectName(prefix = 'E2E Project'): string {
  return `${prefix} ${Date.now()}`;
}

export function uniqueTaskTitle(prefix = 'E2E Task'): string {
  return `${prefix} ${Date.now()}`;
}
