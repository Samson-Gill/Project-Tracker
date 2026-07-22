import { hashPassword, comparePassword } from './password';

describe('password utils', () => {
  it('hashes and verifies a password', async () => {
    const password = 'Password123!';
    const hash = await hashPassword(password);

    expect(hash).not.toBe(password);
    expect(await comparePassword(password, hash)).toBe(true);
    expect(await comparePassword('WrongPassword1!', hash)).toBe(false);
  });

  it('produces different hashes for the same password', async () => {
    const password = 'Password123!';
    const firstHash = await hashPassword(password);
    const secondHash = await hashPassword(password);

    expect(firstHash).not.toBe(secondHash);
  });
});
