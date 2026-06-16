import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import ProfileRoute, { AdminProfileRoute } from '../ProfileRoute';

vi.mock('../../pages/ProfilePage', () => ({ default: () => <div>Profile Page</div> }));
vi.mock('../../pages/AdminProfilePage', () => ({ default: () => <div>Admin Profile Page</div> }));

const renderAt = (element) =>
  render(
    <MemoryRouter initialEntries={['/profile']}>
      <Routes>
        <Route path="/profile" element={element} />
        <Route path="/admin/profile" element={<div>Admin Profile Redirect</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('ProfileRoute', () => {
  afterEach(() => useAuthStore.setState({ user: null }));

  it('renders the member profile page for regular users', () => {
    useAuthStore.setState({ user: { role: 'member', email: 'm@x.com' } });
    renderAt(<ProfileRoute />);
    expect(screen.getByText('Profile Page')).toBeInTheDocument();
  });

  it('redirects admins to the admin profile route', () => {
    useAuthStore.setState({ user: { role: 'admin' } });
    renderAt(<ProfileRoute />);
    expect(screen.getByText('Admin Profile Redirect')).toBeInTheDocument();
  });

  it('AdminProfileRoute renders the admin profile page', () => {
    renderAt(<AdminProfileRoute />);
    expect(screen.getByText('Admin Profile Page')).toBeInTheDocument();
  });
});
