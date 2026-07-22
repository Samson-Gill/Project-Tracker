import { test, expect } from './fixtures/auth';
import { uniqueProjectName } from './fixtures/test-data';

test.describe('Projects', () => {
  test('create project', async ({ authenticatedPage }) => {
    const projectName = uniqueProjectName('Create');

    await authenticatedPage.goto('/projects');
    await authenticatedPage.getByRole('button', { name: /new project/i }).click();
    await authenticatedPage.getByLabel('Name').fill(projectName);
    await authenticatedPage.getByRole('button', { name: /create project/i }).click();

    await expect(authenticatedPage.getByRole('heading', { name: projectName })).toBeVisible();
  });

  test('edit project', async ({ authenticatedPage }) => {
    const originalName = uniqueProjectName('Edit Original');
    const updatedName = uniqueProjectName('Edit Updated');

    await authenticatedPage.goto('/projects');
    await authenticatedPage.getByRole('button', { name: /new project/i }).click();
    await authenticatedPage.getByLabel('Name').fill(originalName);
    await authenticatedPage.getByRole('button', { name: /create project/i }).click();
    await expect(authenticatedPage.getByRole('heading', { name: originalName })).toBeVisible();

    await authenticatedPage.goto('/projects');
    const row = authenticatedPage.getByRole('row', { name: new RegExp(originalName) });
    await row.getByRole('button', { name: 'Open menu' }).click();
    await authenticatedPage.getByRole('menuitem', { name: /edit/i }).click();
    await authenticatedPage.getByLabel('Name').fill(updatedName);
    await authenticatedPage.getByRole('button', { name: /save changes/i }).click();

    await expect(authenticatedPage.getByRole('link', { name: updatedName })).toBeVisible();
  });

  test('delete project', async ({ authenticatedPage }) => {
    const projectName = uniqueProjectName('Delete');

    await authenticatedPage.goto('/projects');
    await authenticatedPage.getByRole('button', { name: /new project/i }).click();
    await authenticatedPage.getByLabel('Name').fill(projectName);
    await authenticatedPage.getByRole('button', { name: /create project/i }).click();
    await expect(authenticatedPage.getByRole('heading', { name: projectName })).toBeVisible();

    await authenticatedPage.goto('/projects');
    const row = authenticatedPage.getByRole('row', { name: new RegExp(projectName) });
    await row.getByRole('button', { name: 'Open menu' }).click();
    await authenticatedPage.getByRole('menuitem', { name: /delete/i }).click();
    await authenticatedPage.getByRole('button', { name: /delete project/i }).click();

    await expect(authenticatedPage.getByRole('link', { name: projectName })).not.toBeVisible();
  });
});
