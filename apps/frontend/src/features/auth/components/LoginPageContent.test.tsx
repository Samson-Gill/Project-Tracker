import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@/test/test-utils';
import userEvent from '@testing-library/user-event';
import { LoginPageContent } from './LoginPageContent';
import * as authService from '@/services/auth';

vi.mock('@/services/auth', () => ({
  login: vi.fn(),
}));

const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

describe('LoginPageContent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders login form fields', () => {
    render(<LoginPageContent />);

    expect(
      screen.getByText('Enter your credentials to access Project Tracker.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('shows validation errors for invalid email', async () => {
    const user = userEvent.setup();
    render(<LoginPageContent />);

    await user.type(screen.getByLabelText(/email/i), 'not-an-email');
    fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form')!);

    expect(await screen.findByText(/invalid email address/i)).toBeInTheDocument();
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('shows validation error for empty password', async () => {
    const user = userEvent.setup();
    render(<LoginPageContent />);

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/password is required/i)).toBeInTheDocument();
  });

  it('submits valid credentials and redirects to dashboard', async () => {
    vi.mocked(authService.login).mockResolvedValue({
      accessToken: 'token',
      user: {
        id: '1',
        firstName: 'Test',
        lastName: 'User',
        email: 'user@example.com',
        role: 'MEMBER',
        avatar: null,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    });

    const user = userEvent.setup();
    render(<LoginPageContent />);

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'Password123!',
      });
    });

    expect(mockReplace).toHaveBeenCalledWith('/');
  });

  it('displays API error message on failed login', async () => {
    const axiosError = {
      isAxiosError: true,
      response: { data: { error: 'Invalid email or password' } },
    };
    vi.mocked(authService.login).mockRejectedValue(axiosError);

    const user = userEvent.setup();
    render(<LoginPageContent />);

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrong');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument();
  });
});
