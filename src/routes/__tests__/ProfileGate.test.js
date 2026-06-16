import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import useProfileStore from '../../store/profileStore';
import ProfileGate from '../ProfileGate';

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<ProfileGate />}>
          <Route path="/" element={<div>App Home</div>} />
          <Route path="/profile/create" element={<div>Create Profile</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

const setStore = (overrides) =>
  useProfileStore.setState({ profile: null, profileStatus: 'idle', fetchProfile: vi.fn(), ...overrides });

describe('ProfileGate', () => {
  afterEach(() => useProfileStore.setState({ profile: null, profileStatus: 'idle' }));

  it('fetches the profile when status is idle', () => {
    const fetchProfile = vi.fn();
    setStore({ profileStatus: 'idle', fetchProfile });
    renderAt('/');
    expect(fetchProfile).toHaveBeenCalled();
  });

  it('shows the loader while loading with no profile yet', () => {
    setStore({ profileStatus: 'loading', profile: null });
    renderAt('/');
    expect(screen.getByText(/Restoring your session/i)).toBeInTheDocument();
  });

  it('redirects to /profile/create when the profile is missing', () => {
    setStore({ profileStatus: 'missing' });
    renderAt('/');
    expect(screen.getByText('Create Profile')).toBeInTheDocument();
  });

  it('allows /profile/create itself when the profile is missing', () => {
    setStore({ profileStatus: 'missing' });
    renderAt('/profile/create');
    expect(screen.getByText('Create Profile')).toBeInTheDocument();
  });

  it('redirects away from /profile/create once the profile is loaded', () => {
    setStore({ profileStatus: 'loaded', profile: { id: 1 } });
    renderAt('/profile/create');
    expect(screen.getByText('App Home')).toBeInTheDocument();
  });

  it('renders the outlet for a loaded profile on a normal route', () => {
    setStore({ profileStatus: 'loaded', profile: { id: 1 } });
    renderAt('/');
    expect(screen.getByText('App Home')).toBeInTheDocument();
  });
});
