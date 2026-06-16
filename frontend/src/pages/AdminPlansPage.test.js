import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../store/adminStore', () => ({ default: vi.fn() }));
vi.mock('../components/admin/AdminPlanList', () => ({ default: () => <div>Plan List</div> }));

import useAdminStore from '../store/adminStore';
import AdminPlansPage from './AdminPlansPage';

const makeStore = (overrides = {}) => ({
  plans: [],
  plansLoading: false,
  plansError: null,
  planMutationError: null,
  planMutationLoading: false,
  planCategories: [],
  planCategoriesLoading: false,
  difficultyLevels: [],
  fetchWorkoutPlans: vi.fn().mockResolvedValue(null),
  fetchPlanCategories: vi.fn().mockResolvedValue(null),
  fetchDifficultyLevels: vi.fn().mockResolvedValue(null),
  deleteWorkoutPlan: vi.fn().mockResolvedValue(null),
  patchWorkoutPlan: vi.fn().mockResolvedValue(null),
  clearPlansError: vi.fn(),
  ...overrides,
});

const useStore = (state) =>
  useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(state) : state));

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminPlansPage />
    </MemoryRouter>
  );

describe('AdminPlansPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the loader while loading with no plans', () => {
    useStore(makeStore({ plansLoading: true }));
    renderPage();
    expect(screen.getByText(/Loading plans/i)).toBeInTheDocument();
  });

  it('renders the management header and list when loaded', () => {
    useStore(makeStore({ plans: [{ id: 1, name: 'Strength', is_active: true }] }));
    renderPage();
    expect(screen.getByRole('heading', { name: 'Plan Management' })).toBeInTheDocument();
    expect(screen.getByText('Plan List')).toBeInTheDocument();
  });
});
