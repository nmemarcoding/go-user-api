import { fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('react-router-dom', () => ({
  useLocation: () => ({ state: null }),
}));

vi.mock('../services/workouts', () => ({
  getTodayWorkoutSession: vi.fn(),
  getWorkoutHistory: vi.fn(),
  getExerciseStats: vi.fn(),
  startWorkoutSession: vi.fn(),
  completeWorkoutSession: vi.fn(),
  cancelWorkoutSession: vi.fn(),
  updateWorkoutSessionExerciseSet: vi.fn(),
}));

vi.mock('../services/plans', () => ({
  getCurrentPlan: vi.fn(),
  getTodayWorkoutStatus: vi.fn(),
  getWorkoutPlanDays: vi.fn(),
}));

import {
  getExerciseStats,
  getTodayWorkoutSession,
  getWorkoutHistory,
  updateWorkoutSessionExerciseSet,
} from '../services/workouts';
import { getCurrentPlan, getTodayWorkoutStatus, getWorkoutPlanDays } from '../services/plans';
import WorkoutPage from './WorkoutPage';

describe('WorkoutPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getTodayWorkoutSession.mockResolvedValue({ session: null });
    getExerciseStats.mockResolvedValue({ items: [] });
    getWorkoutHistory.mockResolvedValue({ items: [] });
    getCurrentPlan.mockResolvedValue(null);
    getTodayWorkoutStatus.mockResolvedValue(null);
    getWorkoutPlanDays.mockResolvedValue([]);
  });

  it('shows the empty state when there is no active plan', async () => {
    render(<WorkoutPage />);

    expect(await screen.findByText('No active workout plan')).toBeInTheDocument();
  });

  it('renders the plan-day list with start buttons and scheduled weekdays', async () => {
    getCurrentPlan.mockResolvedValue({
      enrollment: { id: 5, plan: { id: 9, name: 'Strength Builder' } },
      schedule: [
        { id: 1, weekday: { id: 1, name: 'Monday', sort_order: 1 }, plan_day: { id: 21 } },
        { id: 2, weekday: { id: 3, name: 'Wednesday', sort_order: 3 }, plan_day: { id: 22 } },
      ],
    });
    getTodayWorkoutStatus.mockResolvedValue({
      is_workout_day: true,
      already_completed: false,
      plan_day: { id: 21, title: 'Push Day' },
    });
    getWorkoutPlanDays.mockResolvedValue([
      { id: 21, title: 'Push Day', day_number: 1 },
      { id: 22, title: 'Pull Day', day_number: 2 },
      { id: 23, title: 'Leg Day', day_number: 3 },
    ]);

    render(<WorkoutPage />);

    expect(await screen.findByRole('heading', { name: 'Strength Builder' })).toBeInTheDocument();
    expect(screen.getByText('Push Day')).toBeInTheDocument();
    // Scheduled weekday shown next to its plan day.
    expect(screen.getByText('Monday')).toBeInTheDocument();
    expect(screen.getByText('Wednesday')).toBeInTheDocument();
    // A plan day with no schedule entry is marked unscheduled.
    expect(screen.getByText('Unscheduled')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start today's workout/i })).toBeInTheDocument();
  });

  it('renders the active session view when a session is in progress', async () => {
    getTodayWorkoutSession.mockResolvedValue({
      session: {
        id: 100,
        started_at: new Date().toISOString(),
        exercises: [
          {
            id: 1,
            exercise_name_snapshot: 'Bench Press',
            exercise: { id: 50, name: 'Bench Press', primary_muscle_group: { name: 'Chest' } },
            sets: [
              { id: 1000, set_number: 1, target_reps_min: 8, target_reps_max: 10, is_completed: false, rest_seconds_planned: 60 },
            ],
          },
        ],
      },
    });
    getCurrentPlan.mockResolvedValue({
      enrollment: { id: 5, plan: { id: 9, name: 'Strength Builder' } },
    });

    render(<WorkoutPage />);

    expect(await screen.findByText('Bench Press')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /complete workout/i })).toBeInTheDocument();
    expect(screen.getByText(/sets done/i)).toBeInTheDocument();
  });

  describe('set handling', () => {
    const activeSession = () => ({
      session: {
        id: 100,
        started_at: new Date().toISOString(),
        exercises: [
          {
            id: 1,
            exercise_name_snapshot: 'Bench Press',
            exercise: { id: 50, name: 'Bench Press', primary_muscle_group: { name: 'Chest' } },
            sets: [{ id: 1000, set_number: 1, target_reps_min: 8, target_reps_max: 10, is_completed: false, rest_seconds_planned: 60 }],
          },
        ],
      },
    });

    beforeEach(() => {
      getTodayWorkoutSession.mockResolvedValue(activeSession());
      getCurrentPlan.mockResolvedValue({ enrollment: { id: 5, plan: { id: 9, name: 'Strength Builder' } } });
    });

    it('blocks completing a set without a weight and shows a validation message', async () => {      render(<WorkoutPage />);

      fireEvent.click(await screen.findByRole('button', { name: 'Did it' }));

      expect(await screen.findByText(/enter a weight before marking this set complete/i)).toBeInTheDocument();
      expect(updateWorkoutSessionExerciseSet).not.toHaveBeenCalled();
    });

    it('submits the entered weight when completing a set', async () => {      updateWorkoutSessionExerciseSet.mockResolvedValue({});

      render(<WorkoutPage />);
      await screen.findByText('Bench Press');

      fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '50' } });
      fireEvent.click(screen.getByRole('button', { name: 'Did it' }));

      await waitFor(() => {
        expect(updateWorkoutSessionExerciseSet).toHaveBeenCalledWith(
          100,
          1,
          1000,
          expect.objectContaining({ actual_weight_value: 50, is_completed: true })
        );
      });
    });
  });
});
