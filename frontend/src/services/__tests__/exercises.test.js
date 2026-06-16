import { API, rest } from '../../mocks/handlers';
import { server } from '../../mocks/server';
import {
  addExerciseMedia,
  createExercise,
  deleteExercise,
  deleteExerciseMedia,
  getDifficultyLevels,
  getEquipmentTypes,
  getExercise,
  getExercises,
  getMuscleGroups,
  patchExercise,
  updateExercise,
} from '../exercises';

const passthrough = [
  ['getExercise', () => getExercise(5), 'get', '/exercises/5'],
  ['createExercise', () => createExercise({ name: 'x' }), 'post', '/exercises'],
  ['updateExercise', () => updateExercise(5, { name: 'x' }), 'put', '/exercises/5'],
  ['patchExercise', () => patchExercise(5, { name: 'x' }), 'patch', '/exercises/5'],
  ['deleteExercise', () => deleteExercise(5), 'delete', '/exercises/5'],
  ['addExerciseMedia', () => addExerciseMedia(5, { url: 'u' }), 'post', '/exercises/5/media'],
  ['deleteExerciseMedia', () => deleteExerciseMedia(5, 9), 'delete', '/exercises/5/media/9'],
];

const referenceLists = [
  ['getMuscleGroups', getMuscleGroups, '/muscle-groups'],
  ['getEquipmentTypes', getEquipmentTypes, '/equipment-types'],
  ['getDifficultyLevels', getDifficultyLevels, '/exercise-difficulty-levels'],
];

describe('exercises service', () => {
  it.each(passthrough)('%s issues %s %s', async (name, invoke, method, path) => {
    server.use(rest[method](`${API}${path}`, (req, res, ctx) => res(ctx.json({ data: { ok: name } }))));
    await expect(invoke()).resolves.toEqual({ ok: name });
  });

  it.each(referenceLists)('%s unwraps data.items', async (name, invoke, path) => {
    server.use(rest.get(`${API}${path}`, (req, res, ctx) => res(ctx.json({ data: { items: [{ id: 1 }] } }))));
    await expect(invoke()).resolves.toEqual([{ id: 1 }]);
  });

  it('getExercises returns items and normalized pagination', async () => {
    server.use(
      rest.get(`${API}/exercises`, (req, res, ctx) =>
        res(ctx.json({ data: { items: [{ id: 1 }], pagination: { page: 2, total_pages: 5, total: 90, per_page: 20 } } }))
      )
    );
    const result = await getExercises({ per_page: 20 });
    expect(result.items).toEqual([{ id: 1 }]);
    expect(result.pagination).toEqual({ currentPage: 2, totalPages: 5, totalRecords: 90, perPage: 20 });
  });

  it('getExercises defaults to empty items + fallback pagination when data is missing', async () => {
    server.use(rest.get(`${API}/exercises`, (req, res, ctx) => res(ctx.json({ data: {} }))));
    const result = await getExercises();
    expect(result.items).toEqual([]);
    expect(result.pagination).toMatchObject({ currentPage: 1, perPage: 20 });
  });
});
