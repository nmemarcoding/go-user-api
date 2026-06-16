import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { API, rest } from '../mocks/handlers';
import { server } from '../mocks/server';
import ForgotPasswordPage from './ForgotPasswordPage';

const renderForgot = () =>
  render(
    <MemoryRouter>
      <ForgotPasswordPage />
    </MemoryRouter>
  );

describe('ForgotPasswordPage', () => {
  it('requires an email address', () => {
    renderForgot();
    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));
    expect(screen.getByText('Email is required')).toBeInTheDocument();
  });

  it('shows the confirmation message after a successful request', async () => {
    server.use(rest.post(`${API}/auth/forgot-password`, (req, res, ctx) => res(ctx.json({ data: {} }))));

    renderForgot();
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'user@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(await screen.findByText(/a reset link has been sent/i)).toBeInTheDocument();
  });

  it('surfaces the API error on failure', async () => {
    server.use(
      rest.post(`${API}/auth/forgot-password`, (req, res, ctx) => res(ctx.status(500), ctx.json({ message: 'Mailer down' })))
    );

    renderForgot();
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'user@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(await screen.findByText('Mailer down')).toBeInTheDocument();
  });
});
