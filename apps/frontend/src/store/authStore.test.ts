import { describe, expect, it, beforeEach } from 'vitest';
import { act } from '@testing-library/react';
import { useAuthStore, getAccessToken, setAccessToken, clearAccessToken } from './authStore';

describe('authStore', () => {
  beforeEach(() => {
    act(() => {
      useAuthStore.setState({ accessToken: null });
    });
    localStorage.clear();
  });

  it('stores and retrieves access token', () => {
    act(() => {
      setAccessToken('test-token');
    });

    expect(getAccessToken()).toBe('test-token');
    expect(useAuthStore.getState().accessToken).toBe('test-token');
  });

  it('clears access token', () => {
    act(() => {
      setAccessToken('test-token');
      clearAccessToken();
    });

    expect(getAccessToken()).toBeNull();
  });
});
