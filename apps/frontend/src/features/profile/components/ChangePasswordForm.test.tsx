import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/test-utils';
import userEvent from '@testing-library/user-event';
import { ChangePasswordForm } from './ChangePasswordForm';
import type { SafeUser } from '@project-tracker/shared/types';

vi.mock('../hooks', () => ({
  useChangePassword: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}));

const testUser: SafeUser = {
  id: '11111111-1111-1111-1111-111111111111',
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  role: 'MEMBER',
  avatar: null,
  isActive: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('ChangePasswordForm', () => {
  it('renders password fields', () => {
    render(<ChangePasswordForm user={testUser} />);

    expect(screen.getByLabelText(/current password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^new password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm new password/i)).toBeInTheDocument();
  });

  it('validates password confirmation mismatch', async () => {
    const user = userEvent.setup();
    render(<ChangePasswordForm user={testUser} />);

    await user.type(screen.getByLabelText(/current password/i), 'Password123!');
    await user.type(screen.getByLabelText(/^new password$/i), 'NewPassword1!');
    await user.type(screen.getByLabelText(/confirm new password/i), 'Different1!');
    await user.click(screen.getByRole('button', { name: /update password/i }));

    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
  });

  it('validates weak new password', async () => {
    const user = userEvent.setup();
    render(<ChangePasswordForm user={testUser} />);

    await user.type(screen.getByLabelText(/current password/i), 'Password123!');
    await user.type(screen.getByLabelText(/^new password$/i), 'weak');
    await user.type(screen.getByLabelText(/confirm new password/i), 'weak');
    await user.click(screen.getByRole('button', { name: /update password/i }));

    expect(
      await screen.findByText(/password must be at least 8 characters/i),
    ).toBeInTheDocument();
  });
});
