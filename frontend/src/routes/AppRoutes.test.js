import { render, screen } from '@testing-library/react';
import useAuthStore from '../store/authStore';
import AppRoutes from './AppRoutes';

describe('AppRoutes', () => {
  afterEach(() => useAuthStore.setState({ isAuthenticated: false, sessionStatus: 'idle', user: null }));

  it('redirects anonymous users from the root to the login screen', async () => {
    useAuthStore.setState({ isAuthenticated: false, sessionStatus: 'anonymous', user: null });
    window.history.pushState({}, '', '/');
    render(<AppRoutes />);
    expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument();
  });

  it('renders the 404 page for unknown routes', async () => {
    useAuthStore.setState({ sessionStatus: 'anonymous' });
    window.history.pushState({}, '', '/totally-unknown-route');
    render(<AppRoutes />);
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});
