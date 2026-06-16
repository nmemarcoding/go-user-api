import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { getCurrentPlan, getWorkoutPlans } from '../services/plans';
import PlansPage from './PlansPage';

vi.mock('../services/plans', () => ({ getWorkoutPlans: vi.fn(), getCurrentPlan: vi.fn() }));

const renderPage = () =>
  render(
    <MemoryRouter>
      <PlansPage />
    </MemoryRouter>
  );

describe('PlansPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the loader initially', () => {
    getWorkoutPlans.mockReturnValue(new Promise(() => {}));
    getCurrentPlan.mockResolvedValue(null);
    renderPage();
    expect(screen.getByText(/Loading plans/i)).toBeInTheDocument();
  });

  it('lists active plans grouped by category', async () => {
    getWorkoutPlans.mockResolvedValue({
      items: [{ id: 1, name: 'Strength Builder', is_active: true, days_per_week: 4, category: { name: 'Strength' } }],
    });
    getCurrentPlan.mockResolvedValue(null);
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Strength Builder' })).toBeInTheDocument();
    expect(screen.getByText('Choose your next plan')).toBeInTheDocument();
  });

  it('shows the empty state when there are no active plans', async () => {
    getWorkoutPlans.mockResolvedValue({ items: [] });
    getCurrentPlan.mockResolvedValue(null);
    renderPage();
    expect(await screen.findByText('No plans available')).toBeInTheDocument();
  });

  it('shows an error state when the plans request fails', async () => {
    getWorkoutPlans.mockRejectedValue(new Error('down'));
    getCurrentPlan.mockResolvedValue(null);
    renderPage();
    expect(await screen.findByText('Plans unavailable')).toBeInTheDocument();
  });
});
