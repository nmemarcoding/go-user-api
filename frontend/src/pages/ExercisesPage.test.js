import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { getExercises } from '../services/exercises';
import ExercisesPage from './ExercisesPage';

vi.mock('../services/exercises', () => ({ getExercises: vi.fn() }));

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/exercises']}>
      <ExercisesPage />
    </MemoryRouter>
  );

describe('ExercisesPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the loader initially', () => {
    getExercises.mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByText(/Loading exercises/i)).toBeInTheDocument();
  });

  it('renders exercises grouped by muscle group', async () => {
    getExercises.mockResolvedValue({
      items: [{ id: 1, name: 'Bench Press', primary_muscle_group: { name: 'Chest' } }],
      pagination: { totalPages: 1 },
    });
    renderPage();

    expect(await screen.findByText('Bench Press')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Chest' })).toBeInTheDocument();
  });

  it('shows the empty state when no exercises come back', async () => {
    getExercises.mockResolvedValue({ items: [], pagination: { totalPages: 1 } });
    renderPage();
    expect(await screen.findByText('No exercises found')).toBeInTheDocument();
  });

  it('shows an error state when loading fails', async () => {
    getExercises.mockRejectedValue(new Error('nope'));
    renderPage();
    expect(await screen.findByText('Exercises unavailable')).toBeInTheDocument();
  });
});
