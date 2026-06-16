import useAdminStore from '../../adminStore';
import * as plansService from '../../../services/plans';

vi.mock('../../../services/plans');

const get = () => useAdminStore.getState();

const reset = () =>
  useAdminStore.setState({
    plans: [],
    currentPlan: null,
    planDays: [],
    selectedPlanDayId: null,
    selectedPlanDayExercises: [],
    selectedPlanExerciseId: null,
    selectedPlanExerciseSets: [],
    plansLoading: false,
    plansError: null,
    planCategories: [],
    planMutationLoading: false,
    planMutationError: null,
    planDaysLoading: false,
    planDaysError: null,
    planDayMutationLoading: false,
    planDayMutationError: null,
    planExercisesLoading: false,
    planExercisesError: null,
    planExerciseMutationLoading: false,
    planExerciseMutationError: null,
    planExerciseSetsLoading: false,
    planExerciseSetsError: null,
    planSetMutationLoading: false,
    planSetMutationError: null,
  });

describe('adminStore plans slice', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    reset();
  });

  it('fetchWorkoutPlans loads items', async () => {
    plansService.getWorkoutPlans.mockResolvedValue({ items: [{ id: 1 }], pagination: {} });
    await get().fetchWorkoutPlans();
    expect(get().plans).toEqual([{ id: 1 }]);
  });

  it('fetchWorkoutPlans records errors', async () => {
    plansService.getWorkoutPlans.mockRejectedValue(new Error('x'));
    await expect(get().fetchWorkoutPlans()).rejects.toBeDefined();
    expect(get().plansError).toBeTruthy();
  });

  it('fetchWorkoutPlan stores the current plan', async () => {
    plansService.getWorkoutPlan.mockResolvedValue({ plan: { id: 5 } });
    await get().fetchWorkoutPlan(5);
    expect(get().currentPlan).toEqual({ id: 5 });
  });

  it('clearCurrentPlan resets plan-related state', () => {
    useAdminStore.setState({ currentPlan: { id: 1 }, planDays: [{ id: 1 }] });
    get().clearCurrentPlan();
    expect(get().currentPlan).toBeNull();
    expect(get().planDays).toEqual([]);
  });

  it('fetchPlanCategories loads and caches', async () => {
    plansService.getPlanCategories.mockResolvedValue([{ id: 1 }]);
    await get().fetchPlanCategories();
    await get().fetchPlanCategories();
    expect(plansService.getPlanCategories).toHaveBeenCalledTimes(1);
  });

  it('setPlansFilter / clearPlansFilters / clearPlansError update state', async () => {
    await get().setPlansFilter('category', '2');
    expect(get().plansFilters.category).toBe('2');
    await get().clearPlansFilters();
    expect(get().plansFilters.category).toBe('');
    useAdminStore.setState({ plansError: 'x' });
    get().clearPlansError();
    expect(get().plansError).toBeNull();
  });

  it('createWorkoutPlan prepends the new plan', async () => {
    plansService.createWorkoutPlan.mockResolvedValue({ plan: { id: 9 } });
    await get().createWorkoutPlan({});
    expect(get().plans).toEqual([{ id: 9 }]);
    expect(get().currentPlan).toEqual({ id: 9 });
  });

  it('updateWorkoutPlan and patchWorkoutPlan update the plan', async () => {
    useAdminStore.setState({ plans: [{ id: 9, name: 'A' }] });
    plansService.updateWorkoutPlan.mockResolvedValue({ plan: { id: 9, name: 'B' } });
    await get().updateWorkoutPlan(9, {});
    expect(get().plans[0].name).toBe('B');

    plansService.patchWorkoutPlan.mockResolvedValue({ plan: { id: 9, name: 'C' } });
    await get().patchWorkoutPlan(9, {});
    expect(get().plans[0].name).toBe('C');
  });

  it('deleteWorkoutPlan removes optimistically and rolls back on error', async () => {
    useAdminStore.setState({ plans: [{ id: 9 }, { id: 10 }] });
    plansService.deleteWorkoutPlan.mockRejectedValue(new Error('no'));
    await expect(get().deleteWorkoutPlan(9)).rejects.toBeDefined();
    expect(get().plans).toEqual([{ id: 9 }, { id: 10 }]);
  });

  it('fetchPlanDays loads days and selects the first', async () => {
    plansService.getWorkoutPlanDays.mockResolvedValue([{ id: 1, day_number: 1 }, { id: 2, day_number: 2 }]);
    await get().fetchPlanDays(5);
    expect(get().planDays).toHaveLength(2);
    expect(get().selectedPlanDayId).toBe(1);
  });

  it('selectPlanDay and selectPlanExercise set selection', () => {
    get().selectPlanDay(3);
    get().selectPlanExercise(7);
    expect(get().selectedPlanDayId).toBe(3);
    expect(get().selectedPlanExerciseId).toBe(7);
  });

  it('addPlanDay / updatePlanDay / patchPlanDay mutate days', async () => {
    plansService.createWorkoutPlanDay.mockResolvedValue({ day: { id: 1, day_number: 1 } });
    await get().addPlanDay(5, {});
    expect(get().planDays).toHaveLength(1);

    plansService.updateWorkoutPlanDay.mockResolvedValue({ day: { id: 1, day_number: 1, title: 'Up' } });
    await get().updatePlanDay(5, 1, {});
    expect(get().planDays[0].title).toBe('Up');

    plansService.patchWorkoutPlanDay.mockResolvedValue({ day: { id: 1, day_number: 1, title: 'Patched' } });
    await get().patchPlanDay(5, 1, {});
    expect(get().planDays[0].title).toBe('Patched');
  });

  it('deletePlanDay removes the day', async () => {
    useAdminStore.setState({ planDays: [{ id: 1 }, { id: 2 }], selectedPlanDayId: 1 });
    plansService.deleteWorkoutPlanDay.mockResolvedValue({});
    await get().deletePlanDay(5, 1);
    expect(get().planDays).toEqual([{ id: 2 }]);
  });

  it('fetchDayExercises loads exercises and updates the day count', async () => {
    useAdminStore.setState({ planDays: [{ id: 3, exercises_count: 0 }] });
    plansService.getWorkoutPlanDayExercises.mockResolvedValue([{ id: 1 }, { id: 2 }]);
    await get().fetchDayExercises(5, 3);
    expect(get().selectedPlanDayExercises).toHaveLength(2);
    expect(get().planDays[0].exercises_count).toBe(2);
  });

  it('addExerciseToDay / updateExerciseInDay / patchExerciseInDay mutate exercises', async () => {
    useAdminStore.setState({ planDays: [{ id: 3, exercises_count: 0 }] });
    plansService.createWorkoutPlanDayExercise.mockResolvedValue({ plan_day_exercise: { id: 1, order_index: 0 } });
    await get().addExerciseToDay(5, 3, {});
    expect(get().selectedPlanDayExercises).toHaveLength(1);

    plansService.updateWorkoutPlanDayExercise.mockResolvedValue({ plan_day_exercise: { id: 1, order_index: 0, notes: 'n' } });
    await get().updateExerciseInDay(5, 3, 1, {});
    expect(get().selectedPlanDayExercises[0].notes).toBe('n');

    plansService.patchWorkoutPlanDayExercise.mockResolvedValue({ plan_day_exercise: { id: 1, order_index: 0, notes: 'p' } });
    await get().patchExerciseInDay(5, 3, 1, {});
    expect(get().selectedPlanDayExercises[0].notes).toBe('p');
  });

  it('deleteExerciseFromDay removes the exercise', async () => {
    useAdminStore.setState({ selectedPlanDayExercises: [{ id: 1 }, { id: 2 }], planDays: [{ id: 3, exercises_count: 2 }] });
    plansService.deleteWorkoutPlanDayExercise.mockResolvedValue({});
    await get().deleteExerciseFromDay(5, 3, 1);
    expect(get().selectedPlanDayExercises).toEqual([{ id: 2 }]);
  });

  it('fetchExerciseSets loads sets', async () => {
    plansService.getWorkoutPlanDayExerciseSets.mockResolvedValue({ items: [{ id: 1, set_number: 1 }] });
    await get().fetchExerciseSets(5, 3, 7);
    expect(get().selectedPlanExerciseSets).toHaveLength(1);
  });

  it('set mutations call their service and refetch day exercises', async () => {
    // Each set mutation refetches day exercises (which resets the sets list), so
    // we assert the service + refetch wiring rather than the transient set list.
    plansService.getWorkoutPlanDayExercises.mockResolvedValue([]);
    plansService.createWorkoutPlanDayExerciseSet.mockResolvedValue({ plan_day_exercise_set: { id: 1, set_number: 1 } });
    plansService.updateWorkoutPlanDayExerciseSet.mockResolvedValue({ plan_day_exercise_set: { id: 1, set_number: 1 } });
    plansService.patchWorkoutPlanDayExerciseSet.mockResolvedValue({ plan_day_exercise_set: { id: 1, set_number: 1 } });
    plansService.deleteWorkoutPlanDayExerciseSet.mockResolvedValue({});

    await get().addSetToExercise(5, 3, 7, {});
    await get().updateSet(5, 3, 7, 1, {});
    await get().patchSet(5, 3, 7, 1, {});
    await get().deleteSet(5, 3, 7, 1);

    expect(plansService.createWorkoutPlanDayExerciseSet).toHaveBeenCalled();
    expect(plansService.updateWorkoutPlanDayExerciseSet).toHaveBeenCalled();
    expect(plansService.patchWorkoutPlanDayExerciseSet).toHaveBeenCalled();
    expect(plansService.deleteWorkoutPlanDayExerciseSet).toHaveBeenCalled();
    expect(plansService.getWorkoutPlanDayExercises).toHaveBeenCalledTimes(4);
  });
});
