import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useProjectForm } from './ProjectFormFields';

describe('useProjectForm', () => {
  it('initializes with default values', () => {
    const { result } = renderHook(() => useProjectForm());

    expect(result.current.getValues('name')).toBe('');
    expect(result.current.getValues('status')).toBe('ACTIVE');
  });

  it('validates required project name on submit', async () => {
    const { result } = renderHook(() => useProjectForm());

    const isValid = await result.current.trigger('name');
    const fieldState = result.current.getFieldState('name');

    expect(isValid).toBe(false);
    expect(fieldState.error?.message).toBe('Project name is required');
  });

  it('accepts valid project data', async () => {
    const { result } = renderHook(() => useProjectForm());
    result.current.setValue('name', 'Valid Project');

    let isValid = false;
    await result.current.handleSubmit(
      () => {
        isValid = true;
      },
      () => {},
    )();

    expect(isValid).toBe(true);
  });
});
