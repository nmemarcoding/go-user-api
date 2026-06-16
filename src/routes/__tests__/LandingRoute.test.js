import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import LandingRoute from '../LandingRoute';

vi.mock('../../pages/HomePage', () => ({ default: () => <div>Home Page</div> }));

const renderAt = () =>
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<LandingRoute />} />
        <Route path="/admin" element={<div>Admin Dashboard</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('LandingRoute', () => {
  afterEach(() => useAuthStore.setState({ user: null }));

  it('renders the home page for regular users', () => {
    useAuthStore.setState({ user: { role: 'member', email: 'm@x.com' } });
    renderAt();
    expect(screen.getByText('Home Page')).toBeInTheDocument();
  });

  it('redirects admins to the admin dashboard', () => {
    useAuthStore.setState({ user: { role: 'admin' } });
    renderAt();
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
  });
});
