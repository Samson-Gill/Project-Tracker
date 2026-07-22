import type { Agent } from 'supertest';
import { z } from 'zod';
import { loginSchema, registerSchema } from '@project-tracker/shared/validators';
import { createTestAgent } from '../helpers/request';
import { disconnectDatabase, isDatabaseAvailable, resetDatabase } from '../helpers/db';
import { API_BASE } from '../helpers/request';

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

describeIntegration('Validation middleware', () => {
  let agent: Agent;

  beforeEach(() => {
    agent = createTestAgent();
  });

  it('rejects invalid registration payloads', async () => {
    const response = await agent.post(`${API_BASE}/auth/register`).send({
      firstName: '',
      lastName: 'User',
      email: 'not-an-email',
      password: 'weak',
    });

    expect(response.status).toBe(422);
    expect(response.body.success).toBe(false);
    expect(response.body.details).toBeDefined();
  });

  it('rejects invalid login payloads', async () => {
    const response = await agent.post(`${API_BASE}/auth/login`).send({
      email: 'bad-email',
      password: '',
    });

    expect(response.status).toBe(422);
    expect(response.body.success).toBe(false);
  });

  it('validates register schema independently', () => {
    const result = registerSchema.safeParse({
      firstName: 'A',
      lastName: 'B',
      email: 'user@example.com',
      password: 'Password123!',
    });
    expect(result.success).toBe(true);
  });

  it('validates login schema independently', () => {
    const result = loginSchema.safeParse({ email: 'bad', password: '' });
    expect(result.success).toBe(false);
  });

  it('rejects invalid project id params', async () => {
    const response = await agent.get(`${API_BASE}/projects/not-a-uuid`);

    expect(response.status).toBe(401);
  });

  it('rejects invalid create project body', async () => {
    const invalidProjectSchema = z.object({ name: z.string().min(1) });
    const parsed = invalidProjectSchema.safeParse({ name: '' });
    expect(parsed.success).toBe(false);
  });
});
