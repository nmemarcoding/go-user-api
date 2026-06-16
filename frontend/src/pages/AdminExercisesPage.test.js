import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../store/adminStore', () => ({ default: vi.fn() }));
vi.mock('../components/admin/AdminExerciseList', () => ({ default: () => <div>Exercise List</div> }));

import useAdminStore from '../store/adminStore';
import AdminExercisesPage from './AdminExercisesPage';

const makeStore = (overrides = {}) => ({
  exercises: [],
  exercisesLoading: false,
  exercisesError: null,
  exercisesPagination: { currentPage: 1, totalPages: 1, totalRecords: 0, perPage: 20 },
  exercisesFilters: { search: '', muscleGroup: '', equipmentType: '', difficulty: '', active: 'all' },
  muscleGroups: [],
  equipmentTypes: [],
  difficultyLevels: [],
  exerciseMutationError: null,
  fetchExercises: vi.fn().mockResolvedValue(null),
  setExercisesFilter: vi.fn().mockResolvedValue(null),
  clearExercisesFilters: vi.fn().mockResolvedValue(null),
  deleteExercise: vi.fn().mockResolvedValue(null),
  fetchExerciseReferenceData: vi.fn().mockResolvedValue(null),
  clearExercisesError: vi.fn(),
  ...overrides,
});

const useStore = (state) =>
  useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(state) : state));

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminExercisesPage />
    </MemoryRouter>
  );

describe('AdminExercisesPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the loader while loading with no exercises', () => {
    useStore(makeStore({ exercisesLoading: true }));
    renderPage();
    expect(screen.getByText(/Loading exercises/i)).toBeInTheDocument();
  });

  it('renders the management header and list when loaded', () => {
    useStore(makeStore({ exercises: [{ id: 1, name: 'Squat' }] }));
    renderPage();
    expect(screen.getByRole('heading', { name: 'Exercise Management' })).toBeInTheDocument();
    expect(screen.getByText('Exercise List')).toBeInTheDocument();
  });
});
