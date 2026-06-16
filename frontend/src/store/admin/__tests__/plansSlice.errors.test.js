import useAdminStore from '../../adminStore';
import * as plansService from '../../../services/plans';

vi.mock('../../../services/plans');

const get = () => useAdminStore.getState();

// Each action's catch-block: the service rejects, the action rethrows, and the
// matching error field is populated.
const cases = [
  ['fetchWorkoutPlan', () => get().fetchWorkoutPlan(5), 'getWorkoutPlan', 'plansError'],
  ['fetchPlanCategories', () => get().fetchPlanCategories(), 'getPlanCategories', 'planCategoriesError'],
  ['createWorkoutPlan', () => get().createWorkoutPlan({}), 'createWorkoutPlan', 'planMutationError'],
  ['updateWorkoutPlan', () => get().updateWorkoutPlan(5, {}), 'updateWorkoutPlan', 'planMutationError'],
  ['patchWorkoutPlan', () => get().patchWorkoutPlan(5, {}), 'patchWorkoutPlan', 'planMutationError'],
  ['deleteWorkoutPlan', () => get().deleteWorkoutPlan(5), 'deleteWorkoutPlan', 'planMutationError'],
  ['fetchPlanDays', () => get().fetchPlanDays(5), 'getWorkoutPlanDays', 'planDaysError'],
  ['addPlanDay', () => get().addPlanDay(5, {}), 'createWorkoutPlanDay', 'planDayMutationError'],
  ['updatePlanDay', () => get().updatePlanDay(5, 3, {}), 'updateWorkoutPlanDay', 'planDayMutationError'],
  ['patchPlanDay', () => get().patchPlanDay(5, 3, {}), 'patchWorkoutPlanDay', 'planDayMutationError'],
  ['deletePlanDay', () => get().deletePlanDay(5, 3), 'deleteWorkoutPlanDay', 'planDayMutationError'],
  ['fetchDayExercises', () => get().fetchDayExercises(5, 3), 'getWorkoutPlanDayExercises', 'planExercisesError'],
  ['addExerciseToDay', () => get().addExerciseToDay(5, 3, {}), 'createWorkoutPlanDayExercise', 'planExerciseMutationError'],
  ['updateExerciseInDay', () => get().updateExerciseInDay(5, 3, 7, {}), 'updateWorkoutPlanDayExercise', 'planExerciseMutationError'],
  ['patchExerciseInDay', () => get().patchExerciseInDay(5, 3, 7, {}), 'patchWorkoutPlanDayExercise', 'planExerciseMutationError'],
  ['deleteExerciseFromDay', () => get().deleteExerciseFromDay(5, 3, 7), 'deleteWorkoutPlanDayExercise', 'planExerciseMutationError'],
  ['fetchExerciseSets', () => get().fetchExerciseSets(5, 3, 7), 'getWorkoutPlanDayExerciseSets', 'planExerciseSetsError'],
  ['addSetToExercise', () => get().addSetToExercise(5, 3, 7, {}), 'createWorkoutPlanDayExerciseSet', 'planSetMutationError'],
  ['updateSet', () => get().updateSet(5, 3, 7, 1, {}), 'updateWorkoutPlanDayExerciseSet', 'planSetMutationError'],
  ['patchSet', () => get().patchSet(5, 3, 7, 1, {}), 'patchWorkoutPlanDayExerciseSet', 'planSetMutationError'],
  ['deleteSet', () => get().deleteSet(5, 3, 7, 1), 'deleteWorkoutPlanDayExerciseSet', 'planSetMutationError'],
];

describe('adminStore plans slice — error paths', () => {
  beforeEach(() => vi.clearAllMocks());

  it.each(cases)('%s rejects and records %s via %s', async (name, invoke, service, errorField) => {
    plansService[service].mockRejectedValue(new Error('boom'));
    await expect(invoke()).rejects.toBeDefined();
    expect(useAdminStore.getState()[errorField]).toBeTruthy();
  });
});
