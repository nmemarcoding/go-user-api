import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../store/adminStore', () => ({ default: vi.fn() }));
vi.mock('../components/admin/AdminPlanForm', () => ({ default: () => <div>Plan Form</div> }));

import useAdminStore from '../store/adminStore';
import AdminPlanFormPage from './AdminPlanFormPage';

const makeStore = (overrides = {}) => ({
  currentPlan: null,
  plans: [],
  plansLoading: false,
  plansError: null,
  planMutationLoading: false,
  planMutationError: null,
  fetchWorkoutPlan: vi.fn().mockResolvedValue(null),
  clearCurrentPlan: vi.fn(),
  fetchWorkoutPlans: vi.fn().mockResolvedValue(null),
  fetchPlanCategories: vi.fn().mockResolvedValue(null),
  fetchDifficultyLevels: vi.fn().mockResolvedValue(null),
  createWorkoutPlan: vi.fn().mockResolvedValue(null),
  updateWorkoutPlan: vi.fn().mockResolvedValue(null),
  deleteWorkoutPlan: vi.fn().mockResolvedValue(null),
  clearPlansError: vi.fn(),
  ...overrides,
});

const useStore = (state) =>
  useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(state) : state));

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/admin/plans/create" element={<AdminPlanFormPage />} />
        <Route path="/admin/plans/:planId/edit" element={<AdminPlanFormPage />} />
      </Routes>
    </MemoryRouter>
  );

describe('AdminPlanFormPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders the create form', () => {
    useStore(makeStore());
    renderAt('/admin/plans/create');
    expect(screen.getByRole('heading', { name: 'Create Plan' })).toBeInTheDocument();
    expect(screen.getByText('Plan Form')).toBeInTheDocument();
  });

  it('shows the loader while loading a plan to edit', () => {
    useStore(makeStore({ plansLoading: true, currentPlan: null }));
    renderAt('/admin/plans/5/edit');
    expect(screen.getByText(/Loading plan/i)).toBeInTheDocument();
  });
});
