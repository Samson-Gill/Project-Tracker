import { test, expect } from './fixtures/auth';
import { uniqueProjectName, uniqueTaskTitle } from './fixtures/test-data';

async function createProjectAndNavigate(page: import('@playwright/test').Page, projectName: string) {
  await page.goto('/projects');
  await page.getByRole('button', { name: /new project/i }).click();
  await page.getByLabel('Name').fill(projectName);
  await page.getByRole('button', { name: /create project/i }).click();
  await expect(page.getByRole('heading', { name: projectName })).toBeVisible();
}

test.describe('Tasks and Comments', () => {
  test('create task', async ({ authenticatedPage }) => {
    const projectName = uniqueProjectName('Tasks');
    const taskTitle = uniqueTaskTitle('Create');

    await createProjectAndNavigate(authenticatedPage, projectName);

    await authenticatedPage.getByRole('button', { name: /new task/i }).click();
    await authenticatedPage.getByLabel('Title').fill(taskTitle);
    await authenticatedPage.getByRole('button', { name: /create task/i }).click();

    await expect(authenticatedPage.getByRole('cell', { name: taskTitle })).toBeVisible();
  });

  test('update task status', async ({ authenticatedPage }) => {
    const projectName = uniqueProjectName('Status');
    const taskTitle = uniqueTaskTitle('Status');

    await createProjectAndNavigate(authenticatedPage, projectName);

    await authenticatedPage.getByRole('button', { name: /new task/i }).click();
    await authenticatedPage.getByLabel('Title').fill(taskTitle);
    await authenticatedPage.getByRole('button', { name: /create task/i }).click();
    await expect(authenticatedPage.getByRole('cell', { name: taskTitle })).toBeVisible();

    await authenticatedPage.getByRole('cell', { name: taskTitle }).click();
    const dialog = authenticatedPage.getByRole('dialog');
    await dialog.getByRole('combobox').first().click();
    await authenticatedPage.getByRole('option', { name: 'In Progress' }).click();

    await expect(dialog.getByText('In Progress')).toBeVisible();
  });

  test('add comment', async ({ authenticatedPage }) => {
    const projectName = uniqueProjectName('Comments');
    const taskTitle = uniqueTaskTitle('Comment');
    const commentText = `E2E comment ${Date.now()}`;

    await createProjectAndNavigate(authenticatedPage, projectName);

    await authenticatedPage.getByRole('button', { name: /new task/i }).click();
    await authenticatedPage.getByLabel('Title').fill(taskTitle);
    await authenticatedPage.getByRole('button', { name: /create task/i }).click();
    await authenticatedPage.getByRole('cell', { name: taskTitle }).click();

    await authenticatedPage.getByPlaceholder('Add a comment...').fill(commentText);
    await authenticatedPage.getByRole('button', { name: 'Post Comment' }).click();

    await expect(authenticatedPage.getByText(commentText)).toBeVisible();
  });
});
