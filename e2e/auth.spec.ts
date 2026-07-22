import { test, expect, registerViaApi, loginViaUi, seededUser, E2E_PASSWORD } from './fixtures/auth';
import { uniqueEmail } from './fixtures/test-data';

test.describe('Authentication', () => {
  test('user registration via API', async ({ request }) => {
    const email = uniqueEmail('registration');
    const user = await registerViaApi(request, { email });

    expect(user.accessToken).toBeTruthy();
    expect(user.userId).toBeTruthy();
  });

  test('user login', async ({ page, request }) => {
    const email = uniqueEmail('login');
    await registerViaApi(request, { email });

    await loginViaUi(page, email, E2E_PASSWORD);
    await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible();
  });

  test('login with seeded admin user', async ({ page }) => {
    await loginViaUi(page, seededUser.email, seededUser.password);
    await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible();
  });
});

test.describe('Protected routes', () => {
  test('redirects unauthenticated users to login', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/login/);
  });

  test('redirects unauthenticated users from projects page', async ({ page }) => {
    await page.goto('/projects');
    await expect(page).toHaveURL(/\/login/);
  });

  test('allows authenticated users to access dashboard', async ({ authenticatedPage }) => {
    await authenticatedPage.goto('/');
    await expect(authenticatedPage.getByRole('heading', { name: /welcome back/i })).toBeVisible();
  });
});

test.describe('Logout', () => {
  test('logs out and redirects to login', async ({ authenticatedPage }) => {
    await authenticatedPage.getByRole('button', { name: /open profile/i }).click();
    await authenticatedPage.getByRole('button', { name: /log out/i }).click();

    await expect(authenticatedPage).toHaveURL(/\/login/);

    await authenticatedPage.goto('/');
    await expect(authenticatedPage).toHaveURL(/\/login/);
  });
});
