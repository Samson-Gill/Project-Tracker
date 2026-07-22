import { generateOpaqueToken, hashToken } from './tokenHash';

describe('tokenHash utils', () => {
  it('generates unique opaque tokens', () => {
    const first = generateOpaqueToken();
    const second = generateOpaqueToken();

    expect(first).toHaveLength(64);
    expect(second).toHaveLength(64);
    expect(first).not.toBe(second);
  });

  it('hashes tokens deterministically', () => {
    const token = generateOpaqueToken();
    const firstHash = hashToken(token);
    const secondHash = hashToken(token);

    expect(firstHash).toBe(secondHash);
    expect(firstHash).not.toBe(token);
  });
});
