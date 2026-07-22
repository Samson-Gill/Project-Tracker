import type { Agent } from 'supertest';
import { UserRole } from '@prisma/client';
import bcrypt from 'bcrypt';
import { prisma } from '../../config/database';
import {
  API_BASE,
  authHeader,
  createTestAgent,
  registerUser,
  type AuthSession,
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

async function createAdmin(): Promise<AuthSession> {
  const agent = createTestAgent();
  const email = uniqueEmail('admin');
  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10);

  const admin = await prisma.user.create({
    data: {
      firstName: 'Admin',
      lastName: 'User',
      email,
      password: passwordHash,
      role: UserRole.ADMIN,
      isActive: true,
    },
  });

  const loginResponse = await agent.post(`${API_BASE}/auth/login`).send({
    email,
    password: TEST_PASSWORD,
  });

  return {
    accessToken: loginResponse.body.data.accessToken,
    cookies: (loginResponse.headers['set-cookie'] as string[] | undefined) ?? [],
    user: {
      id: admin.id,
      email: admin.email,
      firstName: admin.firstName,
      lastName: admin.lastName,
    },
  };
}

describeIntegration('Users API', () => {
  let agent: Agent;
  let memberSession: AuthSession;
  let adminSession: AuthSession;

  beforeEach(async () => {
    agent = createTestAgent();
    const member = await registerUser(agent, {
      firstName: 'Member',
      lastName: 'User',
      email: uniqueEmail('member'),
      password: TEST_PASSWORD,
    });
    memberSession = member.session;
    adminSession = await createAdmin();
  });

  it('lists users for admin', async () => {
    const response = await agent
      .get(`${API_BASE}/users`)
      .set(authHeader(adminSession.accessToken));

    expect(response.status).toBe(200);
    expect(response.body.data.items.length).toBeGreaterThanOrEqual(2);
  });

  it('forbids non-admin from listing users', async () => {
    const response = await agent
      .get(`${API_BASE}/users`)
      .set(authHeader(memberSession.accessToken));

    expect(response.status).toBe(403);
  });

  it('gets a user by id', async () => {
    const response = await agent
      .get(`${API_BASE}/users/${memberSession.user.id}`)
      .set(authHeader(memberSession.accessToken));

    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe(memberSession.user.id);
  });

  it('updates user profile', async () => {
    const response = await agent
      .put(`${API_BASE}/users/${memberSession.user.id}`)
      .set(authHeader(memberSession.accessToken))
      .send({ firstName: 'Updated' });

    expect(response.status).toBe(200);
    expect(response.body.data.firstName).toBe('Updated');
  });

  it('allows admin to delete users', async () => {
    const response = await agent
      .delete(`${API_BASE}/users/${memberSession.user.id}`)
      .set(authHeader(adminSession.accessToken));

    expect(response.status).toBe(200);

    const getResponse = await agent
      .get(`${API_BASE}/users/${memberSession.user.id}`)
      .set(authHeader(adminSession.accessToken));

    expect(getResponse.status).toBe(404);
  });
});
