import type { Agent } from 'supertest';
import {
  API_BASE,
  authHeader,
  createTestAgent,
  registerUser,
  type AuthSession,
} from '../helpers/request';
import { disconnectDatabase, isDatabaseAvailable, resetDatabase } from '../helpers/db';
import { TEST_PASSWORD, uniqueEmail, uniqueProjectName } from '../helpers/fixtures';

const describeIntegration = (name: string, fn: () => void) => {
  describe(name, () => {
    let dbAvailable = false;

    beforeAll(async () => {
      dbAvailable = await isDatabaseAvailable();
      if (!dbAvailable) {
        console.warn('Skipping integration tests: database is not available.');
      }
    });

    beforeEach(async () => {
      if (!dbAvailable) return;
      await resetDatabase();
    });

    afterAll(async () => {
      if (dbAvailable) {
        await disconnectDatabase();
      }
    });

    fn();
  });
};

describeIntegration('Comments API', () => {
  let agent: Agent;
  let session: AuthSession;
  let projectId: string;
  let taskId: string;

  beforeEach(async () => {
    agent = createTestAgent();
    const registered = await registerUser(agent, {
      firstName: 'Comment',
      lastName: 'Author',
      email: uniqueEmail('comment'),
      password: TEST_PASSWORD,
    });
    session = registered.session;

    const projectResponse = await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send({ name: uniqueProjectName('Comments'), status: 'ACTIVE' });

    projectId = projectResponse.body.data.id;

    const taskResponse = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks`)
      .set(authHeader(session.accessToken))
      .send({ title: 'Commented Task' });

    taskId = taskResponse.body.data.id;
  });

  it('creates a comment', async () => {
    const response = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks/${taskId}/comments`)
      .set(authHeader(session.accessToken))
      .send({ message: 'Great progress!' });

    expect(response.status).toBe(201);
    expect(response.body.data.message).toBe('Great progress!');
    expect(response.body.data.userId).toBe(session.user.id);
  });

  it('lists comments for a task', async () => {
    await agent
      .post(`${API_BASE}/projects/${projectId}/tasks/${taskId}/comments`)
      .set(authHeader(session.accessToken))
      .send({ message: 'First comment' });

    const response = await agent
      .get(`${API_BASE}/projects/${projectId}/tasks/${taskId}/comments`)
      .set(authHeader(session.accessToken));

    expect(response.status).toBe(200);
    expect(response.body.data.items.length).toBe(1);
  });

  it('deletes a comment', async () => {
    const createResponse = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks/${taskId}/comments`)
      .set(authHeader(session.accessToken))
      .send({ message: 'Delete me' });

    const commentId = createResponse.body.data.id;

    const deleteResponse = await agent
      .delete(`${API_BASE}/projects/${projectId}/tasks/${taskId}/comments/${commentId}`)
      .set(authHeader(session.accessToken));

    expect(deleteResponse.status).toBe(200);
  });
});
