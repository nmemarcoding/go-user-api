import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../store/adminStore', () => ({ default: vi.fn() }));
vi.mock('../store/toastStore', () => ({ __esModule: true, default: vi.fn(() => vi.fn()) }));
vi.mock('../services/exercises', () => ({ getExercises: vi.fn() }));
vi.mock('../components/admin/AdminPlanDaysList', () => ({ default: () => <div>Plan Days List</div> }));
vi.mock('../components/admin/AdminPlanDayManagerModal', () => ({ default: () => null }));
vi.mock('../components/admin/AdminExercisePickerModal', () => ({ default: () => null }));
vi.mock('../components/admin/AdminPlanExerciseSetConfigurator', () => ({ default: () => <div>Set Configurator</div> }));
vi.mock('../components/admin/AdminPlanSetEditorModal', () => ({ default: () => null }));

import { getExercises } from '../services/exercises';
import useAdminStore from '../store/adminStore';
import AdminPlanBuilderPage from './AdminPlanBuilderPage';

const makeStore = (overrides = {}) => ({
  currentPlan: null,
  planDays: [],
  selectedPlanDayId: null,
  selectedPlanDayExercises: [],
  selectedPlanExerciseId: null,
  selectedPlanExerciseSets: [],
  plansLoading: false,
  plansError: null,
  planDaysLoading: false,
  planDaysError: null,
  planDayMutationLoading: false,
  planDayMutationError: null,
  planExercisesLoading: false,
  planExercisesError: null,
  planExerciseMutationError: null,
  planExerciseSetsLoading: false,
  planExerciseSetsError: null,
  planSetMutationLoading: false,
  planSetMutationError: null,
  fetchWorkoutPlan: vi.fn().mockResolvedValue(null),
  clearCurrentPlan: vi.fn(),
  fetchPlanDays: vi.fn().mockResolvedValue(null),
  selectPlanDay: vi.fn(),
  addPlanDay: vi.fn(),
  updatePlanDay: vi.fn(),
  fetchDayExercises: vi.fn().mockResolvedValue(null),
  selectPlanExercise: vi.fn(),
  addExerciseToDay: vi.fn(),
  deleteExerciseFromDay: vi.fn(),
  fetchExerciseSets: vi.fn().mockResolvedValue(null),
  addSetToExercise: vi.fn(),
  updateSet: vi.fn(),
  deleteSet: vi.fn(),
  fetchExerciseReferenceData: vi.fn().mockResolvedValue(null),
  ...overrides,
});

const useStore = (state) => {
  useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(state) : state));
};

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/admin/plans/5/builder']}>
      <Routes>
        <Route path="/admin/plans/:planId/builder" element={<AdminPlanBuilderPage />} />
        <Route path="/admin/plans" element={<div>Plans List</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('AdminPlanBuilderPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getExercises.mockResolvedValue({ items: [], pagination: { totalPages: 1 } });
  });

  it('shows the loader while the plan is loading', async () => {
    useStore(makeStore({ plansLoading: true, currentPlan: null }));
    renderPage();
    expect(await screen.findByText(/Loading plan builder/i)).toBeInTheDocument();
  });

  it('shows an error alert when the plan fails to load', async () => {
    useStore(makeStore({ plansError: 'Boom', currentPlan: null }));
    renderPage();
    expect(await screen.findByText('Unable to load plan')).toBeInTheDocument();
  });

  it('renders the builder with the plan title and days list when loaded', async () => {
    useStore(makeStore({ currentPlan: { id: 5, name: 'My Plan' }, planDays: [{ id: 1, day_number: 1, title: 'Day 1' }], selectedPlanDayId: 1 }));
    renderPage();
    expect(await screen.findByRole('heading', { name: 'My Plan' })).toBeInTheDocument();
    expect(screen.getByText('Plan Days List')).toBeInTheDocument();
  });
});
