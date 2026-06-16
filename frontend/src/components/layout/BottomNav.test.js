import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import BottomNav from './BottomNav';

const renderNav = () =>
  render(
    <MemoryRouter>
      <BottomNav />
    </MemoryRouter>
  );

describe('BottomNav', () => {
  afterEach(() => useAuthStore.setState({ user: null }));

  it('renders the core navigation and a Settings link for regular users', () => {
    useAuthStore.setState({ user: { role: 'member', email: 'm@x.com' } });
    renderNav();
    ['Workout', 'Exercises', 'Library', 'Progress'].forEach((label) => {
      expect(screen.getByText(label)).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: /settings/i })).toHaveAttribute('href', '/profile');
  });

  it('shows an Admin link for admin users', () => {
    useAuthStore.setState({ user: { role: 'admin' } });
    renderNav();
    expect(screen.getByRole('link', { name: /admin/i })).toHaveAttribute('href', '/admin/profile');
  });
});
