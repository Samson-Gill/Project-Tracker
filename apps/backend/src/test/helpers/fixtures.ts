export const TEST_PASSWORD = 'Password123!';

export const testUserFixture = {
  firstName: 'E2E',
  lastName: 'Tester',
  email: 'e2e.tester@example.com',
  password: TEST_PASSWORD,
};

export function uniqueEmail(prefix = 'user'): string {
  return `${prefix}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@example.com`;
}

export function uniqueProjectName(prefix = 'Project'): string {
  return `${prefix} ${Date.now()}`;
}
