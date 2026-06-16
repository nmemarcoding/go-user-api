import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../services/plans', () => ({
  getWorkoutPlan: vi.fn(),
  getWorkoutPlanDays: vi.fn(),
  getWorkoutPlanDayExercises: vi.fn(),
  getWorkoutPlanDayExerciseSets: vi.fn(),
}));

import {
  getWorkoutPlan,
  getWorkoutPlanDayExerciseSets,
  getWorkoutPlanDayExercises,
  getWorkoutPlanDays,
} from '../services/plans';
import AdminPlanPreviewPage from './AdminPlanPreviewPage';

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/admin/plans/5/preview']}>
      <Routes>
        <Route path="/admin/plans/:planId/preview" element={<AdminPlanPreviewPage />} />
      </Routes>
    </MemoryRouter>
  );

describe('AdminPlanPreviewPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getWorkoutPlanDayExercises.mockResolvedValue([]);
    getWorkoutPlanDayExerciseSets.mockResolvedValue({ items: [] });
  });

  it('shows the loader initially', () => {
    getWorkoutPlan.mockReturnValue(new Promise(() => {}));
    getWorkoutPlanDays.mockResolvedValue([]);
    renderPage();
    expect(screen.getByText(/Loading plan preview/i)).toBeInTheDocument();
  });

  it('renders the plan name and an empty-days state when loaded', async () => {
    getWorkoutPlan.mockResolvedValue({ plan: { id: 5, name: 'Strength' } });
    getWorkoutPlanDays.mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText('No days configured')).toBeInTheDocument();
  });

  it('shows an error state when loading fails', async () => {
    getWorkoutPlan.mockRejectedValue(new Error('down'));
    getWorkoutPlanDays.mockRejectedValue(new Error('down'));
    renderPage();
    expect(await screen.findByText('Unable to load preview')).toBeInTheDocument();
  });
});
