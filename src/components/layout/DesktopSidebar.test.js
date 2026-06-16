import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import DesktopSidebar from './DesktopSidebar';

const renderSidebar = (onLogoutClick = () => {}) =>
  render(
    <MemoryRouter>
      <DesktopSidebar onLogoutClick={onLogoutClick} />
    </MemoryRouter>
  );

describe('DesktopSidebar', () => {
  afterEach(() => useAuthStore.setState({ user: null }));

  it('renders the primary nav and a Profile link for regular users', () => {
    useAuthStore.setState({ user: { role: 'member', email: 'm@x.com' } });
    renderSidebar();
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('href', '/profile');
    expect(screen.queryByRole('link', { name: 'Admin dashboard' })).not.toBeInTheDocument();
  });

  it('shows the admin dashboard link for admins', () => {
    useAuthStore.setState({ user: { role: 'admin' } });
    renderSidebar();
    expect(screen.getByRole('link', { name: 'Admin dashboard' })).toHaveAttribute('href', '/admin');
  });

  it('invokes the logout handler', () => {
    const onLogout = vi.fn();
    renderSidebar(onLogout);
    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(onLogout).toHaveBeenCalled();
  });
});
