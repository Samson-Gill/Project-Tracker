import type { Agent } from 'supertest';
import {
  API_BASE,
  authHeader,
  createTestAgent,
  registerUser,
} from '../helpers/request';
import { disconnectDatabase, isDatabaseAvailable, resetDatabase } from '../helpers/db';
import { TEST_PASSWORD, uniqueEmail } from '../helpers/fixtures';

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

describeIntegration('Auth API', () => {
  let agent: Agent;

  beforeEach(() => {
    agent = createTestAgent();
  });

  it('registers a new user', async () => {
    const email = uniqueEmail('register');
    const { response } = await registerUser(agent, {
      firstName: 'New',
      lastName: 'User',
      email,
      password: TEST_PASSWORD,
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe(email.toLowerCase());
    expect(response.body.data.accessToken).toBeDefined();
    expect(response.headers['set-cookie']).toBeDefined();
  });

  it('rejects duplicate registration', async () => {
    const email = uniqueEmail('duplicate');
    await registerUser(agent, {
      firstName: 'First',
      lastName: 'User',
      email,
      password: TEST_PASSWORD,
    });

    const duplicate = await agent.post(`${API_BASE}/auth/register`).send({
      firstName: 'Second',
      lastName: 'User',
      email,
      password: TEST_PASSWORD,
    });

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.success).toBe(false);
  });

  it('logs in with valid credentials', async () => {
    const email = uniqueEmail('login');
    await registerUser(agent, {
      firstName: 'Login',
      lastName: 'User',
      email,
      password: TEST_PASSWORD,
    });

    const response = await agent.post(`${API_BASE}/auth/login`).send({
      email,
      password: TEST_PASSWORD,
    });

    expect(response.status).toBe(200);
    expect(response.body.data.accessToken).toBeDefined();
  });

  it('rejects invalid login credentials', async () => {
    const response = await agent.post(`${API_BASE}/auth/login`).send({
      email: 'missing@example.com',
      password: 'WrongPass1!',
    });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it('returns profile for authenticated users', async () => {
    const email = uniqueEmail('profile');
    const { session } = await registerUser(agent, {
      firstName: 'Profile',
      lastName: 'User',
      email,
      password: TEST_PASSWORD,
    });

    const response = await agent
      .get(`${API_BASE}/auth/profile`)
      .set(authHeader(session.accessToken));

    expect(response.status).toBe(200);
    expect(response.body.data.email).toBe(email.toLowerCase());
  });

  it('rejects unauthenticated profile requests', async () => {
    const response = await agent.get(`${API_BASE}/auth/profile`);

    expect(response.status).toBe(401);
  });

  it('logs out and clears refresh token', async () => {
    const { session } = await registerUser(agent, {
      firstName: 'Logout',
      lastName: 'User',
      email: uniqueEmail('logout'),
      password: TEST_PASSWORD,
    });

    const response = await agent
      .post(`${API_BASE}/auth/logout`)
      .set('Cookie', session.cookies);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Logged out successfully');
  });
});
