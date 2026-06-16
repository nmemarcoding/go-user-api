import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useProfileStore from '../store/profileStore';
import useLogout from '../hooks/useLogout';
import ProfilePage from './ProfilePage';

vi.mock('../hooks/useLogout');

const mockLogout = vi.fn().mockResolvedValue();

const renderProfile = () =>
  render(
    <MemoryRouter initialEntries={['/profile']}>
      <Routes>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/edit" element={<div>Edit Screen</div>} />
        <Route path="/profile/create" element={<div>Create Screen</div>} />
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route path="/progress" element={<div>Progress Screen</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('ProfilePage', () => {
  beforeEach(() => {
    mockLogout.mockClear();
    useLogout.mockReturnValue(mockLogout);
    useAuthStore.setState({ user: { email: 'jo@example.com' } });
    useProfileStore.setState({ profile: null, profileStatus: 'idle', profileError: null, fetchProfile: vi.fn() });
  });

  it('shows the loader while the profile is loading', () => {
    useProfileStore.setState({ profileStatus: 'loading' });
    renderProfile();
    expect(screen.getByText(/Loading settings/i)).toBeInTheDocument();
  });

  it('shows an inline error when the profile failed to load', () => {
    useProfileStore.setState({ profileStatus: 'error', profileError: { message: 'Boom' } });
    renderProfile();
    expect(screen.getByText('Boom')).toBeInTheDocument();
  });

  it('shows an empty state and links to profile creation when missing', () => {
    useProfileStore.setState({ profileStatus: 'missing', profile: null });
    renderProfile();
    expect(screen.getByText('No profile yet')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /create profile/i }));
    expect(screen.getByText('Create Screen')).toBeInTheDocument();
  });

  it('renders the profile name and navigates to edit via Manage', () => {
    useProfileStore.setState({ profileStatus: 'loaded', profile: { first_name: 'Jo', last_name: 'Lee' } });
    renderProfile();
    expect(screen.getByText('Jo Lee')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Manage' }));
    expect(screen.getByText('Edit Screen')).toBeInTheDocument();
  });

  it('logs out and navigates to login', async () => {
    useProfileStore.setState({ profileStatus: 'loaded', profile: { first_name: 'Jo', last_name: 'Lee' } });
    renderProfile();
    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(await screen.findByText('Login Screen')).toBeInTheDocument();
    expect(mockLogout).toHaveBeenCalled();
  });
});
