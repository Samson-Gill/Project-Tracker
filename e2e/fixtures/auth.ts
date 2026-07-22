import { test as base, expect, type Page, type APIRequestContext } from '@playwright/test';
import { E2E_PASSWORD, seededUser, uniqueEmail } from './test-data';

const API_URL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
const API_BASE = `${API_URL}/api/v1`;

export interface AuthenticatedUser {
  email: string;
  password: string;
  accessToken: string;
  userId: string;
}

async function registerViaApi(
  request: APIRequestContext,
  overrides?: Partial<{ firstName: string; lastName: string; email: string; password: string }>,
): Promise<AuthenticatedUser> {
  const email = overrides?.email ?? uniqueEmail('register');
  const password = overrides?.password ?? E2E_PASSWORD;

  const response = await request.post(`${API_BASE}/auth/register`, {
    data: {
      firstName: overrides?.firstName ?? 'E2E',
      lastName: overrides?.lastName ?? 'User',
      email,
      password,
    },
  });

  expect(response.ok()).toBeTruthy();
  const body = await response.json();

  return {
    email,
    password,
    accessToken: body.data.accessToken,
    userId: body.data.user.id,
  };
}

async function loginViaApi(
  request: APIRequestContext,
  email: string,
  password: string,
): Promise<AuthenticatedUser> {
  const response = await request.post(`${API_BASE}/auth/login`, {
    data: { email, password },
  });

  expect(response.ok()).toBeTruthy();
  const body = await response.json();

  return {
    email,
    password,
    accessToken: body.data.accessToken,
    userId: body.data.user.id,
  };
}

async function loginViaUi(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}

export const test = base.extend<{
  authenticatedUser: AuthenticatedUser;
  authenticatedPage: Page;
}>({
  authenticatedUser: async ({ request }, use) => {
    const user = await registerViaApi(request);
    await use(user);
  },

  authenticatedPage: async ({ page, request }, use) => {
    const user = await registerViaApi(request);
    await loginViaUi(page, user.email, user.password);
    await use(page);
  },
});

export { expect, API_BASE, API_URL, registerViaApi, loginViaApi, loginViaUi, seededUser, E2E_PASSWORD };
