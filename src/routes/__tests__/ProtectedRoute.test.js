import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import ProtectedRoute from '../ProtectedRoute';

const renderAt = (path = '/secret') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/secret" element={<div>Secret Area</div>} />
        </Route>
        <Route path="/login" element={<div>Login Screen</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('ProtectedRoute', () => {
  afterEach(() => useAuthStore.setState({ isAuthenticated: false, sessionStatus: 'idle', user: null }));

  it('shows the loader while the session is still resolving', () => {
    useAuthStore.setState({ sessionStatus: 'loading', isAuthenticated: false });
    renderAt();
    expect(screen.getByText(/Restoring your session/i)).toBeInTheDocument();
    expect(screen.queryByText('Secret Area')).not.toBeInTheDocument();
  });

  it('redirects unauthenticated users to /login', () => {
    useAuthStore.setState({ sessionStatus: 'anonymous', isAuthenticated: false });
    renderAt();
    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    expect(screen.queryByText('Secret Area')).not.toBeInTheDocument();
  });

  it('renders the protected outlet when authenticated', () => {
    useAuthStore.setState({ sessionStatus: 'authenticated', isAuthenticated: true });
    renderAt();
    expect(screen.getByText('Secret Area')).toBeInTheDocument();
  });
});
