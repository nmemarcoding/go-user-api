import { API, rest } from '../../mocks/handlers';
import { server } from '../../mocks/server';
import {
  cancelMyPlanEnrollment,
  createMyPlanEnrollment,
  createMyPlanSchedule,
  createWorkoutPlan,
  createWorkoutPlanDay,
  createWorkoutPlanDayExercise,
  createWorkoutPlanDayExerciseSet,
  deleteWorkoutPlan,
  deleteWorkoutPlanDay,
  deleteWorkoutPlanDayExercise,
  deleteWorkoutPlanDayExerciseSet,
  getCurrentPlan,
  getCurrentPlanWeek,
  getMyPlanSchedule,
  getMyPlans,
  getPlanCategories,
  getTodayWorkoutStatus,
  getWorkoutPlan,
  getWorkoutPlanDay,
  getWorkoutPlanDayExercises,
  getWorkoutPlanDayExerciseSet,
  getWorkoutPlanDayExerciseSets,
  getWorkoutPlanDays,
  getWorkoutPlans,
  patchWorkoutPlan,
  patchWorkoutPlanDay,
  patchWorkoutPlanDayExercise,
  patchWorkoutPlanDayExerciseSet,
  replaceMyPlanSchedule,
  reorderWorkoutPlanDayExercises,
  updateWorkoutPlan,
  updateWorkoutPlanDay,
  updateWorkoutPlanDayExercise,
  updateWorkoutPlanDayExerciseSet,
} from '../plans';

const passthrough = [
  ['getWorkoutPlan', () => getWorkoutPlan(5), 'get', '/plans/5'],
  ['createWorkoutPlan', () => createWorkoutPlan({ n: 1 }), 'post', '/plans'],
  ['updateWorkoutPlan', () => updateWorkoutPlan(5, {}), 'put', '/plans/5'],
  ['patchWorkoutPlan', () => patchWorkoutPlan(5, {}), 'patch', '/plans/5'],
  ['deleteWorkoutPlan', () => deleteWorkoutPlan(5), 'delete', '/plans/5'],
  ['getWorkoutPlanDay', () => getWorkoutPlanDay(5, 3), 'get', '/plans/5/days/3'],
  ['createWorkoutPlanDay', () => createWorkoutPlanDay(5, {}), 'post', '/plans/5/days'],
  ['updateWorkoutPlanDay', () => updateWorkoutPlanDay(5, 3, {}), 'put', '/plans/5/days/3'],
  ['patchWorkoutPlanDay', () => patchWorkoutPlanDay(5, 3, {}), 'patch', '/plans/5/days/3'],
  ['deleteWorkoutPlanDay', () => deleteWorkoutPlanDay(5, 3), 'delete', '/plans/5/days/3'],
  ['createWorkoutPlanDayExercise', () => createWorkoutPlanDayExercise(5, 3, {}), 'post', '/plans/5/days/3/exercises'],
  ['updateWorkoutPlanDayExercise', () => updateWorkoutPlanDayExercise(5, 3, 7, {}), 'put', '/plans/5/days/3/exercises/7'],
  ['patchWorkoutPlanDayExercise', () => patchWorkoutPlanDayExercise(5, 3, 7, {}), 'patch', '/plans/5/days/3/exercises/7'],
  ['deleteWorkoutPlanDayExercise', () => deleteWorkoutPlanDayExercise(5, 3, 7), 'delete', '/plans/5/days/3/exercises/7'],
  ['reorderWorkoutPlanDayExercises', () => reorderWorkoutPlanDayExercises(5, 3, { order: [] }), 'post', '/plans/5/days/3/exercises/reorder'],
  ['getWorkoutPlanDayExerciseSet', () => getWorkoutPlanDayExerciseSet(5, 3, 7, 9), 'get', '/plans/5/days/3/exercises/7/sets/9'],
  ['createWorkoutPlanDayExerciseSet', () => createWorkoutPlanDayExerciseSet(5, 3, 7, {}), 'post', '/plans/5/days/3/exercises/7/sets'],
  ['updateWorkoutPlanDayExerciseSet', () => updateWorkoutPlanDayExerciseSet(5, 3, 7, 9, {}), 'put', '/plans/5/days/3/exercises/7/sets/9'],
  ['patchWorkoutPlanDayExerciseSet', () => patchWorkoutPlanDayExerciseSet(5, 3, 7, 9, {}), 'patch', '/plans/5/days/3/exercises/7/sets/9'],
  ['deleteWorkoutPlanDayExerciseSet', () => deleteWorkoutPlanDayExerciseSet(5, 3, 7, 9), 'delete', '/plans/5/days/3/exercises/7/sets/9'],
  ['getCurrentPlan', getCurrentPlan, 'get', '/my-plans/current'],
  ['getTodayWorkoutStatus', getTodayWorkoutStatus, 'get', '/my-plans/current/today'],
  ['getCurrentPlanWeek', getCurrentPlanWeek, 'get', '/my-plans/current/week'],
  ['getMyPlans', getMyPlans, 'get', '/my-plans'],
  ['createMyPlanEnrollment', () => createMyPlanEnrollment({}), 'post', '/my-plans'],
  ['getMyPlanSchedule', () => getMyPlanSchedule(5), 'get', '/my-plans/5/schedule'],
  ['createMyPlanSchedule', () => createMyPlanSchedule(5, {}), 'post', '/my-plans/5/schedule'],
  ['replaceMyPlanSchedule', () => replaceMyPlanSchedule(5, {}), 'put', '/my-plans/5/schedule'],
  ['cancelMyPlanEnrollment', () => cancelMyPlanEnrollment(5), 'post', '/my-plans/5/cancel'],
];

const unwrapItems = [
  ['getPlanCategories', getPlanCategories, '/plan-categories'],
  ['getWorkoutPlanDays', () => getWorkoutPlanDays(5), '/plans/5/days'],
  ['getWorkoutPlanDayExercises', () => getWorkoutPlanDayExercises(5, 3), '/plans/5/days/3/exercises'],
];

describe('plans service', () => {
  it.each(passthrough)('%s issues %s %s', async (name, invoke, method, path) => {
    server.use(rest[method](`${API}${path}`, (req, res, ctx) => res(ctx.json({ data: { ok: name } }))));
    await expect(invoke()).resolves.toEqual({ ok: name });
  });

  it.each(unwrapItems)('%s unwraps data.items', async (name, invoke, path) => {
    server.use(rest.get(`${API}${path}`, (req, res, ctx) => res(ctx.json({ data: { items: [{ id: 1 }] } }))));
    await expect(invoke()).resolves.toEqual([{ id: 1 }]);
  });

  it('getWorkoutPlans returns items and normalized pagination', async () => {
    server.use(
      rest.get(`${API}/plans`, (req, res, ctx) =>
        res(ctx.json({ data: { items: [{ id: 1 }], pagination: { page: 1, total_pages: 1, total: 1, per_page: 10 } } }))
      )
    );
    const result = await getWorkoutPlans({ page: 1, per_page: 10, category_id: 2, days_per_week: 3, difficulty_level_id: 4, is_active: 'true' });
    expect(result.items).toEqual([{ id: 1 }]);
    expect(result.pagination).toEqual({ currentPage: 1, totalPages: 1, totalRecords: 1, perPage: 10 });
  });

  it('getWorkoutPlanDayExerciseSets falls back to an empty items list', async () => {
    server.use(rest.get(`${API}/plans/5/days/3/exercises/7/sets`, (req, res, ctx) => res(ctx.json({ data: null }))));
    await expect(getWorkoutPlanDayExerciseSets(5, 3, 7)).resolves.toEqual({ items: [] });
  });
});
