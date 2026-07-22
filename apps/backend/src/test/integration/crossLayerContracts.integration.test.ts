import type { Agent } from 'supertest';
import {
  createCommentSchema,
  createProjectSchema,
  createTaskSchema,
} from '@project-tracker/shared/validators';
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

/**
 * Verifies that payloads passing frontend shared validators are accepted by the API,
 * and payloads failing validators receive 422 from the API.
 */
describeIntegration('Cross-layer FE/BE contracts', () => {
  let agent: Agent;
  let session: AuthSession;

  beforeEach(async () => {
    agent = createTestAgent();
    const registered = await registerUser(agent, {
      firstName: 'Contract',
      lastName: 'Tester',
      email: uniqueEmail('contract'),
      password: TEST_PASSWORD,
    });
    session = registered.session;
  });

  it('accepts project payload that passes createProjectSchema', async () => {
    const payload = { name: uniqueProjectName('Contract'), status: 'ACTIVE' as const };
    expect(createProjectSchema.safeParse(payload).success).toBe(true);

    const response = await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send(payload);

    expect(response.status).toBe(201);
    expect(response.body.data.name).toBe(payload.name);
  });

  it('rejects project payload that fails createProjectSchema with 422', async () => {
    const payload = { name: '' };
    expect(createProjectSchema.safeParse(payload).success).toBe(false);

    const response = await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send(payload);

    expect(response.status).toBe(422);
    expect(response.body.success).toBe(false);
  });

  it('accepts task payload that passes createTaskSchema', async () => {
    const projectResponse = await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send({ name: uniqueProjectName('TaskContract'), status: 'ACTIVE' });

    const projectId = projectResponse.body.data.id;
    const payload = { title: 'Contract task', priority: 'HIGH' as const };
    expect(createTaskSchema.safeParse(payload).success).toBe(true);

    const response = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks`)
      .set(authHeader(session.accessToken))
      .send(payload);

    expect(response.status).toBe(201);
    expect(response.body.data.title).toBe(payload.title);
  });

  it('rejects task payload that fails createTaskSchema with 422', async () => {
    const projectResponse = await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send({ name: uniqueProjectName('TaskReject'), status: 'ACTIVE' });

    const projectId = projectResponse.body.data.id;
    const payload = { title: '' };
    expect(createTaskSchema.safeParse(payload).success).toBe(false);

    const response = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks`)
      .set(authHeader(session.accessToken))
      .send(payload);

    expect(response.status).toBe(422);
  });

  it('accepts comment payload that passes createCommentSchema', async () => {
    const projectResponse = await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send({ name: uniqueProjectName('CommentContract'), status: 'ACTIVE' });

    const projectId = projectResponse.body.data.id;

    const taskResponse = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks`)
      .set(authHeader(session.accessToken))
      .send({ title: 'Comment target' });

    const taskId = taskResponse.body.data.id;
    const payload = { message: 'Frontend-shaped comment' };
    expect(createCommentSchema.safeParse(payload).success).toBe(true);

    const response = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks/${taskId}/comments`)
      .set(authHeader(session.accessToken))
      .send(payload);

    expect(response.status).toBe(201);
    expect(response.body.data.message).toBe(payload.message);
  });

  it('rejects whitespace-only comment with 422 (regression for Jul 19 bug)', async () => {
    const projectResponse = await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send({ name: uniqueProjectName('CommentReject'), status: 'ACTIVE' });

    const projectId = projectResponse.body.data.id;

    const taskResponse = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks`)
      .set(authHeader(session.accessToken))
      .send({ title: 'Comment target' });

    const taskId = taskResponse.body.data.id;
    const payload = { message: '   ' };
    expect(createCommentSchema.safeParse(payload).success).toBe(false);

    const response = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks/${taskId}/comments`)
      .set(authHeader(session.accessToken))
      .send(payload);

    expect(response.status).toBe(422);
  });

  it('rejects wrong field name "content" instead of "message" with 422', async () => {
    const projectResponse = await agent
      .post(`${API_BASE}/projects`)
      .set(authHeader(session.accessToken))
      .send({ name: uniqueProjectName('FieldName'), status: 'ACTIVE' });

    const projectId = projectResponse.body.data.id;

    const taskResponse = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks`)
      .set(authHeader(session.accessToken))
      .send({ title: 'Field test' });

    const taskId = taskResponse.body.data.id;

    const response = await agent
      .post(`${API_BASE}/projects/${projectId}/tasks/${taskId}/comments`)
      .set(authHeader(session.accessToken))
      .send({ content: 'Wrong field name' });

    expect(response.status).toBe(422);
  });
});
