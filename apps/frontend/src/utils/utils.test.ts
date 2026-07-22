import { describe, expect, it } from 'vitest';
import { getApiErrorMessage } from './getApiErrorMessage';
import { getUserInitials } from './getUserInitials';
import { formatDate } from './formatDate';

describe('getApiErrorMessage', () => {
  it('extracts message from axios errors', () => {
    const error = {
      isAxiosError: true,
      response: { data: { error: 'Invalid credentials' } },
    };

    expect(getApiErrorMessage(error, 'Fallback')).toBe('Invalid credentials');
  });

  it('returns fallback for axios errors without response data', () => {
    const error = { isAxiosError: true, response: undefined };

    expect(getApiErrorMessage(error, 'Something went wrong')).toBe('Something went wrong');
  });

  it('returns Error message for standard errors', () => {
    expect(getApiErrorMessage(new Error('Network failed'), 'Fallback')).toBe('Network failed');
  });

  it('returns fallback for unknown errors', () => {
    expect(getApiErrorMessage('unknown', 'Fallback')).toBe('Fallback');
  });
});

describe('getUserInitials', () => {
  it('returns uppercase initials from first and last name', () => {
    expect(getUserInitials('john', 'doe')).toBe('JD');
  });

  it('handles extra whitespace', () => {
    expect(getUserInitials('  jane ', ' smith ')).toBe('JS');
  });

  it('returns ? when names are empty', () => {
    expect(getUserInitials('', '')).toBe('?');
  });
});

describe('formatDate', () => {
  it('formats ISO date strings', () => {
    const formatted = formatDate('2026-01-15T00:00:00.000Z');
    expect(formatted).toMatch(/Jan/);
    expect(formatted).toMatch(/15/);
    expect(formatted).toMatch(/2026/);
  });
});
