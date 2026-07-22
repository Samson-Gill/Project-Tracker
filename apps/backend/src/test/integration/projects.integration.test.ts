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

describeIntegration('Projects API', () => {
  let agent: Agent;
  let session: AuthSession;

  beforeEach(async () => {
    agent = createTestAgent();
    const registered = await registerUser(agent, {
      firstName: 'Project',
      lastName: 'Owner',
      email: uniqueEmail('project'),
      password: TEST_PASSWORD,
    });
    session = registered.session;
  });

  it('creates a project', async () => {
    const name = uniqueProjectName('Create');
    const response = await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send({ name, description: 'Test project', status: 'ACTIVE' });

    expect(response.status).toBe(201);
    expect(response.body.data.name).toBe(name);
    expect(response.body.data.createdById).toBe(session.user.id);
  });

  it('lists projects for authenticated user', async () => {
    const name = uniqueProjectName('List');
    await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send({ name, status: 'ACTIVE' });

    const response = await agent
      .get(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken));

    expect(response.status).toBe(200);
    expect(response.body.data.items.some((p: { name: string }) => p.name === name)).toBe(true);
  });

  it('gets a project by id', async () => {
    const createResponse = await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send({ name: uniqueProjectName('Get'), status: 'ACTIVE' });

    const projectId = createResponse.body.data.id;

    const response = await agent
      .get(`${API_BASE}/projects/${projectId}`)
      .set(authHeader(session.accessToken));

    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe(projectId);
  });

  it('updates a project', async () => {
    const createResponse = await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send({ name: uniqueProjectName('Update'), status: 'ACTIVE' });

    const projectId = createResponse.body.data.id;
    const updatedName = uniqueProjectName('Updated');

    const response = await agent
      .put(`${API_BASE}/projects/${projectId}`)
      .set(authHeader(session.accessToken))
      .send({ name: updatedName });

    expect(response.status).toBe(200);
    expect(response.body.data.name).toBe(updatedName);
  });

  it('deletes a project', async () => {
    const createResponse = await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send({ name: uniqueProjectName('Delete'), status: 'ACTIVE' });

    const projectId = createResponse.body.data.id;

    const deleteResponse = await agent
      .delete(`${API_BASE}/projects/${projectId}`)
      .set(authHeader(session.accessToken));

    expect(deleteResponse.status).toBe(200);

    const getResponse = await agent
      .get(`${API_BASE}/projects/${projectId}`)
      .set(authHeader(session.accessToken));

    expect(getResponse.status).toBe(404);
  });

  it('rejects unauthenticated project access', async () => {
    const response = await agent.get(`${API_BASE}/projects`);

    expect(response.status).toBe(401);
  });
});
