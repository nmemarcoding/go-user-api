import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../store/adminStore', () => ({ default: vi.fn() }));
vi.mock('../components/admin/AdminExerciseForm', () => ({ default: () => <div>Exercise Form</div> }));
vi.mock('../components/admin/AdminExerciseMediaManager', () => ({ default: () => <div>Media</div> }));

import useAdminStore from '../store/adminStore';
import AdminExerciseFormPage from './AdminExerciseFormPage';

const makeStore = (overrides = {}) => ({
  selectedExercise: null,
  exercises: [],
  exercisesLoading: false,
  exercisesError: null,
  exerciseMutationLoading: false,
  exerciseMutationError: null,
  exerciseMediaLoading: false,
  exerciseMediaError: null,
  referenceDataLoading: false,
  fetchExerciseDetail: vi.fn().mockResolvedValue(null),
  clearSelectedExercise: vi.fn(),
  fetchExerciseReferenceData: vi.fn().mockResolvedValue(null),
  createExercise: vi.fn().mockResolvedValue(null),
  updateExercise: vi.fn().mockResolvedValue(null),
  deleteExercise: vi.fn().mockResolvedValue(null),
  addExerciseMedia: vi.fn().mockResolvedValue(null),
  deleteExerciseMedia: vi.fn().mockResolvedValue(null),
  ...overrides,
});

const useStore = (state) =>
  useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(state) : state));

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/admin/exercises/create" element={<AdminExerciseFormPage />} />
        <Route path="/admin/exercises/:exerciseId/edit" element={<AdminExerciseFormPage />} />
      </Routes>
    </MemoryRouter>
  );

describe('AdminExerciseFormPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders the create form', () => {
    useStore(makeStore());
    renderAt('/admin/exercises/create');
    expect(screen.getByRole('heading', { name: 'Create Exercise' })).toBeInTheDocument();
    expect(screen.getByText('Exercise Form')).toBeInTheDocument();
  });

  it('shows the loader while loading an exercise to edit', () => {
    useStore(makeStore({ exercisesLoading: true, selectedExercise: null }));
    renderAt('/admin/exercises/5/edit');
    expect(screen.getByText(/Loading exercise/i)).toBeInTheDocument();
  });
});
