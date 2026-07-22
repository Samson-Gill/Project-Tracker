import { parseDurationToMs } from './parseDuration';

describe('parseDurationToMs', () => {
  it('parses supported duration units', () => {
    expect(parseDurationToMs('30s')).toBe(30_000);
    expect(parseDurationToMs('15m')).toBe(15 * 60 * 1000);
    expect(parseDurationToMs('2h')).toBe(2 * 60 * 60 * 1000);
    expect(parseDurationToMs('7d')).toBe(7 * 24 * 60 * 60 * 1000);
  });

  it('throws for invalid duration strings', () => {
    expect(() => parseDurationToMs('invalid')).toThrow('Invalid duration format');
  });
});
