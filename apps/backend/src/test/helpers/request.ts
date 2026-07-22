import request, { type Agent, type Response } from 'supertest';
import { createApp } from '../../app';
import { API_VERSION } from '@project-tracker/shared/constants';
import type { RegisterInput } from '@project-tracker/shared/validators';

export const API_BASE = `/api/${API_VERSION}`;

export function createTestAgent(): Agent {
  return request(createApp());
}

export interface AuthSession {
  accessToken: string;
  cookies: string[];
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

export async function registerUser(
  agent: Agent,
  input: RegisterInput,
): Promise<{ response: Response; session: AuthSession }> {
  const response = await agent.post(`${API_BASE}/auth/register`).send(input);

  const cookies = (response.headers['set-cookie'] as string[] | undefined) ?? [];
  const body = response.body;

  return {
    response,
    session: {
      accessToken: body.data.accessToken,
      cookies,
      user: body.data.user,
    },
  };
}

export function authHeader(token: string): { Authorization: string } {
  return { Authorization: `Bearer ${token}` };
}
