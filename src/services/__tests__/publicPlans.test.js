import { API, rest } from '../../mocks/handlers';
import { server } from '../../mocks/server';
import {
  getPublicWorkoutPlan,
  getPublicWorkoutPlanDayExerciseSets,
  getPublicWorkoutPlanDayExercises,
  getPublicWorkoutPlanDays,
  getPublicWorkoutPlans,
} from '../publicPlans';

describe('publicPlans service', () => {
  it('getPublicWorkoutPlan unwraps the payload', async () => {
    server.use(rest.get(`${API}/plans/5`, (req, res, ctx) => res(ctx.json({ data: { id: 5 } }))));
    await expect(getPublicWorkoutPlan(5)).resolves.toEqual({ id: 5 });
  });

  it('getPublicWorkoutPlans returns items + normalized pagination', async () => {
    server.use(
      rest.get(`${API}/plans`, (req, res, ctx) =>
        res(ctx.json({ data: { items: [{ id: 1 }], pagination: { page: 1, total_pages: 1, total: 1, per_page: 12 } } }))
      )
    );
    const result = await getPublicWorkoutPlans({ category_id: 2 });
    expect(result.items).toEqual([{ id: 1 }]);
    expect(result.pagination).toMatchObject({ currentPage: 1, perPage: 12 });
  });

  it('getPublicWorkoutPlanDays unwraps data.items', async () => {
    server.use(rest.get(`${API}/plans/5/days`, (req, res, ctx) => res(ctx.json({ data: { items: [{ id: 1 }] } }))));
    await expect(getPublicWorkoutPlanDays(5)).resolves.toEqual([{ id: 1 }]);
  });

  it('getPublicWorkoutPlanDayExercises unwraps data.items', async () => {
    server.use(rest.get(`${API}/plans/5/days/3/exercises`, (req, res, ctx) => res(ctx.json({ data: { items: [{ id: 2 }] } }))));
    await expect(getPublicWorkoutPlanDayExercises(5, 3)).resolves.toEqual([{ id: 2 }]);
  });

  it('getPublicWorkoutPlanDayExerciseSets falls back to empty items', async () => {
    server.use(rest.get(`${API}/plans/5/days/3/exercises/7/sets`, (req, res, ctx) => res(ctx.json({ data: null }))));
    await expect(getPublicWorkoutPlanDayExerciseSets(5, 3, 7)).resolves.toEqual({ items: [] });
  });
});
