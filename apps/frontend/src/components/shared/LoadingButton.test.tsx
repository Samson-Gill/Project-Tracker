import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test/test-utils';
import { LoadingButton } from './LoadingButton';

describe('LoadingButton', () => {
  it('renders children when not loading', () => {
    render(<LoadingButton>Submit</LoadingButton>);
    expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
  });

  it('shows loading text and disables button when loading', () => {
    render(
      <LoadingButton loading loadingText="Saving...">
        Submit
      </LoadingButton>,
    );

    const button = screen.getByRole('button', { name: 'Saving...' });
    expect(button).toBeDisabled();
  });
});
