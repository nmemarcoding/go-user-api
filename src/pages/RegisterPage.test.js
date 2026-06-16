import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { API, rest } from '../mocks/handlers';
import { server } from '../mocks/server';
import useAuthStore from '../store/authStore';
import RegisterPage from './RegisterPage';

const renderRegister = () =>
  render(
    <MemoryRouter initialEntries={['/register']}>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<div>Login Screen</div>} />
      </Routes>
    </MemoryRouter>
  );

const fill = ({ email = 'new@example.com', password = 'secret1', confirm = 'secret1' } = {}) => {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
  fireEvent.change(screen.getByLabelText('Confirm Password'), { target: { value: confirm } });
};

describe('RegisterPage', () => {
  beforeEach(() => {
    useAuthStore.setState({ isAuthenticated: false, sessionStatus: 'anonymous', user: null });
  });

  it('flags a too-short password and a mismatched confirmation', () => {
    renderRegister();
    fill({ password: '123', confirm: '456' });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(screen.getByText('Password must be at least 6 characters')).toBeInTheDocument();
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
  });

  it('registers and redirects to the login page on success', async () => {
    server.use(
      rest.post(`${API}/auth/register`, (req, res, ctx) => res(ctx.status(201), ctx.json({ data: { user: { id: 1 } } })))
    );

    renderRegister();
    fill();
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Login Screen')).toBeInTheDocument();
  });

  it('shows the API error message when registration fails', async () => {
    server.use(
      rest.post(`${API}/auth/register`, (req, res, ctx) => res(ctx.status(409), ctx.json({ message: 'Email already registered' })))
    );

    renderRegister();
    fill();
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Email already registered')).toBeInTheDocument();
  });
});
