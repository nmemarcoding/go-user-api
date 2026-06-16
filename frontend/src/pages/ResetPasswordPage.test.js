import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { API, rest } from '../mocks/handlers';
import { server } from '../mocks/server';
import ResetPasswordPage from './ResetPasswordPage';

const renderReset = (entry = '/reset-password') =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <ResetPasswordPage />
    </MemoryRouter>
  );

const fill = ({ token = 'reset-token', password = 'secret1', confirm = 'secret1' } = {}) => {
  fireEvent.change(screen.getByLabelText('Reset Token'), { target: { value: token } });
  fireEvent.change(screen.getByLabelText('New Password'), { target: { value: password } });
  fireEvent.change(screen.getByLabelText('Confirm Password'), { target: { value: confirm } });
};

describe('ResetPasswordPage', () => {
  it('prefills the token from the query string', () => {
    renderReset('/reset-password?token=abc-123');
    expect(screen.getByLabelText('Reset Token')).toHaveValue('abc-123');
  });

  it('validates password length and confirmation match', () => {
    renderReset();
    fill({ password: '123', confirm: '999' });
    fireEvent.click(screen.getByRole('button', { name: 'Reset password' }));

    expect(screen.getByText('Password must be at least 6 characters')).toBeInTheDocument();
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
  });

  it('shows the success state and hides the form after reset', async () => {
    server.use(rest.post(`${API}/auth/reset-password`, (req, res, ctx) => res(ctx.json({ data: {} }))));

    renderReset();
    fill();
    fireEvent.click(screen.getByRole('button', { name: 'Reset password' }));

    expect(await screen.findByText(/your password has been reset successfully/i)).toBeInTheDocument();
    expect(screen.queryByLabelText('Reset Token')).not.toBeInTheDocument();
  });

  it('surfaces the API error on failure', async () => {
    server.use(
      rest.post(`${API}/auth/reset-password`, (req, res, ctx) => res(ctx.status(400), ctx.json({ message: 'Token expired' })))
    );

    renderReset();
    fill();
    fireEvent.click(screen.getByRole('button', { name: 'Reset password' }));

    expect(await screen.findByText('Token expired')).toBeInTheDocument();
  });
});
