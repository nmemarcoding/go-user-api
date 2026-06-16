import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { API, rest } from '../mocks/handlers';
import { server } from '../mocks/server';
import useAuthStore from '../store/authStore';
import LoginPage from './LoginPage';

const renderLogin = (state) =>
  render(
    <MemoryRouter initialEntries={[state ? { pathname: '/login', state } : '/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<div>Home Screen</div>} />
        <Route path="/admin" element={<div>Admin Screen</div>} />
      </Routes>
    </MemoryRouter>
  );

const fillCredentials = (email = 'user@example.com', password = 'secret1') => {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
};

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false, sessionStatus: 'anonymous' });
  });

  it('validates required fields before submitting', () => {
    renderLogin();
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
  });

  it('logs a regular user in and redirects home', async () => {
    server.use(
      rest.post(`${API}/auth/login`, (req, res, ctx) =>
        res(ctx.json({ data: { token: 'tok', refresh_token: 'ref', user: { id: 1, role: 'member', email: 'user@example.com' } } }))
      )
    );

    renderLogin();
    fillCredentials();
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Home Screen')).toBeInTheDocument();
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(localStorage.getItem('workout_app_access_token')).toBe('tok');
  });

  it('authenticates and navigates away from the login page on success', async () => {
    // Note: LoginPage's mount effect redirects any authenticated user to '/';
    // admin -> /admin routing is handled by LandingRoute (covered separately).
    server.use(
      rest.post(`${API}/auth/login`, (req, res, ctx) =>
        res(ctx.json({ data: { token: 'tok', user: { id: 2, role: 'admin', email: 'a@x.com' } } }))
      )
    );

    renderLogin();
    fillCredentials('a@x.com', 'secret1');
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Home Screen')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Login' })).not.toBeInTheDocument();
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it('shows the API error message on failed login', async () => {
    server.use(
      rest.post(`${API}/auth/login`, (req, res, ctx) => res(ctx.status(401), ctx.json({ message: 'Invalid credentials' })))
    );

    renderLogin();
    fillCredentials('user@example.com', 'wrong');
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});
