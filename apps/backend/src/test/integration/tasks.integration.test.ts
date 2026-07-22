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

describeIntegration('Tasks API', () => {
  let agent: Agent;
  let session: AuthSession;
  let projectId: string;

  beforeEach(async () => {
    agent = createTestAgent();
    const registered = await registerUser(agent, {
      firstName: 'Task',
      lastName: 'Owner',
      email: uniqueEmail('task'),
      password: TEST_PASSWORD,
    });
    session = registered.session;

    const projectResponse = await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send({ name: uniqueProjectName('Tasks'), status: 'ACTIVE' });

    projectId = projectResponse.body.data.id;
  });

  it('creates a task', async () => {
    const response = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks`)
      .set(authHeader(session.accessToken))
      .send({ title: 'New Task', priority: 'HIGH' });

    expect(response.status).toBe(201);
    expect(response.body.data.title).toBe('New Task');
    expect(response.body.data.status).toBe('TODO');
  });

  it('lists tasks for a project', async () => {
    await agent
      .post(`${API_BASE}/projects/${projectId}/tasks`)
      .set(authHeader(session.accessToken))
      .send({ title: 'Listed Task' });

    const response = await agent
      .get(`${API_BASE}/projects/${projectId}/tasks`)
      .set(authHeader(session.accessToken));

    expect(response.status).toBe(200);
    expect(response.body.data.items.length).toBe(1);
  });

  it('updates task status', async () => {
    const createResponse = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks`)
      .set(authHeader(session.accessToken))
      .send({ title: 'Status Task' });

    const taskId = createResponse.body.data.id;

    const response = await agent
      .patch(`${API_BASE}/projects/${projectId}/tasks/${taskId}/status`)
      .set(authHeader(session.accessToken))
      .send({ status: 'IN_PROGRESS' });

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('IN_PROGRESS');
  });

  it('updates a task', async () => {
    const createResponse = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks`)
      .set(authHeader(session.accessToken))
      .send({ title: 'Original Title' });

    const taskId = createResponse.body.data.id;

    const response = await agent
      .put(`${API_BASE}/projects/${projectId}/tasks/${taskId}`)
      .set(authHeader(session.accessToken))
      .send({ title: 'Updated Title' });

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe('Updated Title');
  });

  it('deletes a task', async () => {
    const createResponse = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks`)
      .set(authHeader(session.accessToken))
      .send({ title: 'Delete Me' });

    const taskId = createResponse.body.data.id;

    const deleteResponse = await agent
      .delete(`${API_BASE}/projects/${projectId}/tasks/${taskId}`)
      .set(authHeader(session.accessToken));

    expect(deleteResponse.status).toBe(200);
  });
});
