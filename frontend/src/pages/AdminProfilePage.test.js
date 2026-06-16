import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useProfileStore from '../store/profileStore';
import AdminProfilePage from './AdminProfilePage';

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminProfilePage />
    </MemoryRouter>
  );

describe('AdminProfilePage', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: { email: 'admin@x.com' } });
    useProfileStore.setState({ profile: null, profileStatus: 'idle', profileError: null, fetchProfile: vi.fn() });
  });

  it('shows the loader while loading', () => {
    useProfileStore.setState({ profileStatus: 'loading' });
    renderPage();
    expect(screen.getByText(/Loading admin profile/i)).toBeInTheDocument();
  });

  it('shows an empty state on error', () => {
    useProfileStore.setState({ profileStatus: 'error', profileError: { message: 'Boom' } });
    renderPage();
    expect(screen.getByText('Admin profile unavailable')).toBeInTheDocument();
  });

  it('renders the admin profile with a display name once loaded', () => {
    useProfileStore.setState({ profileStatus: 'loaded', profile: { first_name: 'Ada', last_name: 'Admin' } });
    renderPage();
    expect(screen.getByRole('heading', { name: 'Admin Profile' })).toBeInTheDocument();
    expect(screen.getByText('Ada Admin')).toBeInTheDocument();
  });
});
