import { HealthService } from './healthService';

const queryRawMock = jest.fn();

jest.mock('../config', () => ({
  prisma: {
    $queryRaw: (...args: unknown[]) => queryRawMock(...args),
  },
}));

describe('HealthService', () => {
  beforeEach(() => {
    queryRawMock.mockReset();
  });

  it('reports ok when the database is reachable', async () => {
    queryRawMock.mockResolvedValue([{ '?column?': 1 }]);

    const service = new HealthService();
    const result = await service.check();

    expect(result.status).toBe('ok');
    expect(result.database).toBe('connected');
    expect(result.uptime).toBeGreaterThanOrEqual(0);
    expect(typeof result.timestamp).toBe('string');
  });

  it('reports degraded when the database is unreachable', async () => {
    queryRawMock.mockRejectedValue(new Error('connection refused'));

    const service = new HealthService();
    const result = await service.check();

    expect(result.status).toBe('degraded');
    expect(result.database).toBe('disconnected');
  });
});
