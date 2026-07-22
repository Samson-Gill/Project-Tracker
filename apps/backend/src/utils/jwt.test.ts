import { signAccessToken, verifyAccessToken } from './jwt';

describe('jwt utils', () => {
  it('signs and verifies an access token', () => {
    const payload = {
      sub: 'user-id',
      email: 'user@example.com',
      role: 'MEMBER' as const,
    };

    const token = signAccessToken(payload);
    const decoded = verifyAccessToken(token);

    expect(decoded.sub).toBe(payload.sub);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.role).toBe(payload.role);
  });

  it('rejects tampered tokens', () => {
    const token = signAccessToken({
      sub: 'user-id',
      email: 'user@example.com',
      role: 'MEMBER',
    });

    expect(() => verifyAccessToken(`${token}invalid`)).toThrow();
  });
});
