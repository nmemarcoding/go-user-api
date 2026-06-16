import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import AdminRoute from '../AdminRoute';

const renderAt = () =>
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<div>Admin Area</div>} />
        </Route>
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route path="/" element={<div>Home</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('AdminRoute', () => {
  afterEach(() => useAuthStore.setState({ isAuthenticated: false, sessionStatus: 'idle', user: null }));

  it('shows the loader while the session resolves', () => {
    useAuthStore.setState({ sessionStatus: 'loading' });
    renderAt();
    expect(screen.getByText(/Restoring your session/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated users to /login', () => {
    useAuthStore.setState({ sessionStatus: 'anonymous', isAuthenticated: false });
    renderAt();
    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('redirects authenticated non-admins to home', () => {
    useAuthStore.setState({ sessionStatus: 'authenticated', isAuthenticated: true, user: { role: 'member', email: 'm@x.com' } });
    renderAt();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.queryByText('Admin Area')).not.toBeInTheDocument();
  });

  it('renders the admin outlet for admin users', () => {
    useAuthStore.setState({ sessionStatus: 'authenticated', isAuthenticated: true, user: { role: 'admin' } });
    renderAt();
    expect(screen.getByText('Admin Area')).toBeInTheDocument();
  });
});
