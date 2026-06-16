import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import {
  createMyPlanEnrollment,
  createMyPlanSchedule,
  getCurrentPlan,
  getWorkoutPlan,
  getWorkoutPlanDayExercises,
  getWorkoutPlanDays,
} from '../services/plans';
import PlanDetailPage from './PlanDetailPage';

vi.mock('../services/plans', () => ({
  getWorkoutPlan: vi.fn(),
  getWorkoutPlanDays: vi.fn(),
  getWorkoutPlanDayExercises: vi.fn(),
  getCurrentPlan: vi.fn(),
  createMyPlanEnrollment: vi.fn(),
  createMyPlanSchedule: vi.fn(),
  replaceMyPlanSchedule: vi.fn(),
  cancelMyPlanEnrollment: vi.fn(),
}));

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/plans/5']}>
      <Routes>
        <Route path="/plans/:planId" element={<PlanDetailPage />} />
        <Route path="/workout" element={<div>Workout Screen</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('PlanDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCurrentPlan.mockResolvedValue(null);
    getWorkoutPlanDayExercises.mockResolvedValue([]);
  });

  it('shows the loader initially', () => {
    getWorkoutPlan.mockReturnValue(new Promise(() => {}));
    getWorkoutPlanDays.mockResolvedValue([]);
    renderPage();
    expect(screen.getByText(/Loading plan/i)).toBeInTheDocument();
  });

  it('renders the plan days and schedule once loaded', async () => {
    getWorkoutPlan.mockResolvedValue({ id: 5, name: 'Strength Builder', category: { name: 'Strength' }, days_per_week: 1 });
    getWorkoutPlanDays.mockResolvedValue([{ id: 10, title: 'Day 1', day_number: 1 }]);
    renderPage();

    expect(await screen.findByText('Day 1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start workout plan/i })).toBeInTheDocument();
  });

  it('activates the plan and navigates to the workout screen', async () => {
    getWorkoutPlan.mockResolvedValue({ id: 5, name: 'Strength Builder', days_per_week: 1 });
    getWorkoutPlanDays.mockResolvedValue([{ id: 10, title: 'Day 1', day_number: 1 }]);
    createMyPlanEnrollment.mockResolvedValue({ enrollment: { id: 99 } });
    createMyPlanSchedule.mockResolvedValue({});

    renderPage();
    const activate = await screen.findByRole('button', { name: /start workout plan/i });
    fireEvent.click(activate);

    expect(await screen.findByText('Workout Screen')).toBeInTheDocument();
    expect(createMyPlanEnrollment).toHaveBeenCalled();
  });
});
