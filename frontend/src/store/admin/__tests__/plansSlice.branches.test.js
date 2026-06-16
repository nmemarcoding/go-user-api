import useAdminStore from '../../adminStore';
import * as plansService from '../../../services/plans';

vi.mock('../../../services/plans');

const get = () => useAdminStore.getState();

// Covers the "empty response shape" fallback branches where the slice keeps the
// existing state because the service returned no entity.
describe('adminStore plans slice — empty-response fallbacks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAdminStore.setState({
      plans: [{ id: 5 }],
      currentPlan: { id: 5 },
      planDays: [{ id: 3, day_number: 1 }],
      selectedPlanDayExercises: [{ id: 7, order_index: 0 }],
      selectedPlanExerciseSets: [{ id: 1, set_number: 1 }],
    });
  });

  it('createWorkoutPlan keeps state when no plan is returned', async () => {
    plansService.createWorkoutPlan.mockResolvedValue({ plan: null });
    await get().createWorkoutPlan({});
    expect(get().plans).toEqual([{ id: 5 }]);
  });

  it('updateWorkoutPlan / patchWorkoutPlan keep plans when no plan is returned', async () => {
    plansService.updateWorkoutPlan.mockResolvedValue({ plan: null });
    plansService.patchWorkoutPlan.mockResolvedValue({ plan: null });
    await get().updateWorkoutPlan(5, {});
    await get().patchWorkoutPlan(5, {});
    expect(get().plans).toEqual([{ id: 5 }]);
  });

  it('day mutations keep days when no day is returned', async () => {
    plansService.createWorkoutPlanDay.mockResolvedValue({ day: null });
    plansService.updateWorkoutPlanDay.mockResolvedValue({ day: null });
    plansService.patchWorkoutPlanDay.mockResolvedValue({ day: null });
    await get().addPlanDay(5, {});
    await get().updatePlanDay(5, 3, {});
    await get().patchPlanDay(5, 3, {});
    expect(get().planDays).toHaveLength(1);
  });

  it('exercise mutations keep exercises when no exercise is returned', async () => {
    plansService.createWorkoutPlanDayExercise.mockResolvedValue({});
    plansService.updateWorkoutPlanDayExercise.mockResolvedValue({});
    plansService.patchWorkoutPlanDayExercise.mockResolvedValue({});
    await get().addExerciseToDay(5, 3, {});
    await get().updateExerciseInDay(5, 3, 7, {});
    await get().patchExerciseInDay(5, 3, 7, {});
    expect(get().selectedPlanDayExercises).toHaveLength(1);
  });

  it('set mutations no-op when no set is returned', async () => {
    plansService.createWorkoutPlanDayExerciseSet.mockResolvedValue({});
    plansService.updateWorkoutPlanDayExerciseSet.mockResolvedValue({});
    plansService.patchWorkoutPlanDayExerciseSet.mockResolvedValue({});
    await get().addSetToExercise(5, 3, 7, {});
    await get().updateSet(5, 3, 7, 1, {});
    await get().patchSet(5, 3, 7, 1, {});
    expect(get().planSetMutationLoading).toBe(false);
  });

  it('fetchExerciseSets accepts a bare array response', async () => {
    plansService.getWorkoutPlanDayExerciseSets.mockResolvedValue([{ id: 2, set_number: 1 }]);
    await get().fetchExerciseSets(5, 3, 7);
    expect(get().selectedPlanExerciseSets).toEqual([{ id: 2, set_number: 1 }]);
  });

  it('fetchPlanDays handles a non-array response', async () => {
    plansService.getWorkoutPlanDays.mockResolvedValue(null);
    await get().fetchPlanDays(5);
    expect(get().planDays).toEqual([]);
  });
});
