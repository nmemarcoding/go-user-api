import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { getDashboardWithMeta } from '../services/dashboard';
import useAuthStore from '../store/authStore';
import useProfileStore from '../store/profileStore';
import HomePage from './HomePage';

vi.mock('../services/dashboard', () => ({ getDashboardWithMeta: vi.fn() }));

const renderPage = () =>
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  );

describe('HomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({ user: { email: 'jo@example.com' } });
    useProfileStore.setState({ profile: null, fetchProfile: vi.fn().mockResolvedValue(null) });
  });

  it('shows the loader initially', () => {
    getDashboardWithMeta.mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByText(/Loading dashboard/i)).toBeInTheDocument();
  });

  it('greets the user once the dashboard loads', async () => {
    getDashboardWithMeta.mockResolvedValue({ data: { quick_stats: {}, recent_workouts: [] }, serverDate: '' });
    renderPage();
    expect(await screen.findByText('Welcome back, jo')).toBeInTheDocument();
  });

  it('shows an error state when the dashboard fails to load', async () => {
    getDashboardWithMeta.mockRejectedValue(new Error('boom'));
    renderPage();
    expect(await screen.findByText('Dashboard unavailable')).toBeInTheDocument();
  });
});
