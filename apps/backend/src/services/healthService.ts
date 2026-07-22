import type { HealthCheckResponse } from '@project-tracker/shared/types';
import { prisma } from '../config';

export class HealthService {
  async check(): Promise<HealthCheckResponse> {
    const timestamp = new Date().toISOString();
    const uptime = process.uptime();
    const database = await this.checkDatabase();

    const status = database === 'connected' ? 'ok' : 'degraded';

    return {
      status,
      timestamp,
      uptime,
      database,
    };
  }

  private async checkDatabase(): Promise<'connected' | 'disconnected'> {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return 'connected';
    } catch {
      return 'disconnected';
    }
  }
}

export const healthService = new HealthService();
