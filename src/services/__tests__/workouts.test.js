import { API, rest } from '../../mocks/handlers';
import { server } from '../../mocks/server';
import {
  cancelWorkoutSession,
  completeWorkoutSession,
  finishWorkoutSession,
  getExerciseStats,
  getTodayWorkoutSession,
  getUpcomingWorkoutSessions,
  getWorkoutHistory,
  getWorkoutSession,
  getWorkoutSessionExercise,
  getWorkoutSessionExerciseSets,
  getWorkoutSessionExercises,
  getWorkoutSessionProgress,
  getWorkoutSessionSummary,
  skipWorkoutSession,
  startWorkoutSession,
  updateWorkoutSessionExerciseSet,
} from '../workouts';

const cases = [
  ['getTodayWorkoutSession', getTodayWorkoutSession, 'get', '/workouts/current'],
  ['getWorkoutHistory', () => getWorkoutHistory({ status: 'completed' }), 'get', '/workouts'],
  ['getUpcomingWorkoutSessions', getUpcomingWorkoutSessions, 'get', '/workouts'],
  ['getWorkoutSession', () => getWorkoutSession(5), 'get', '/workouts/5'],
  ['startWorkoutSession', () => startWorkoutSession({ plan: 1 }), 'post', '/workouts'],
  ['finishWorkoutSession', () => finishWorkoutSession(5), 'post', '/workouts/5/complete'],
  ['cancelWorkoutSession', () => cancelWorkoutSession(5), 'post', '/workouts/5/abandon'],
  ['skipWorkoutSession', () => skipWorkoutSession(5), 'post', '/workouts/5/skip'],
  ['getWorkoutSessionExercises', () => getWorkoutSessionExercises(5), 'get', '/workouts/5/exercises'],
  ['getWorkoutSessionExercise', () => getWorkoutSessionExercise(5, 7), 'get', '/workouts/5/exercises/7'],
  ['getWorkoutSessionExerciseSets', () => getWorkoutSessionExerciseSets(5, 7), 'get', '/workouts/5/exercises/7/sets'],
  ['getWorkoutSessionProgress', () => getWorkoutSessionProgress(5), 'get', '/workouts/5/progress'],
  ['getWorkoutSessionSummary', () => getWorkoutSessionSummary(5), 'get', '/workouts/5/summary'],
  ['completeWorkoutSession', () => completeWorkoutSession(5), 'post', '/workouts/5/complete'],
  ['updateWorkoutSessionExerciseSet', () => updateWorkoutSessionExerciseSet(5, 7, 9, { reps: 8 }), 'patch', '/workouts/5/exercises/7/sets/9'],
  ['getExerciseStats', getExerciseStats, 'get', '/exercise-stats'],
];

describe('workouts service', () => {
  it.each(cases)('%s issues %s %s and unwraps the payload', async (name, invoke, method, path) => {
    server.use(rest[method](`${API}${path}`, (req, res, ctx) => res(ctx.json({ data: { ok: name } }))));
    await expect(invoke()).resolves.toEqual({ ok: name });
  });

  it('propagates errors', async () => {
    server.use(rest.get(`${API}/workouts/current`, (req, res, ctx) => res(ctx.status(500), ctx.json({ message: 'x' }))));
    await expect(getTodayWorkoutSession()).rejects.toBeDefined();
  });
});
