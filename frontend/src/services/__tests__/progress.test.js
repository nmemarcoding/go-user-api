import { API, rest } from '../../mocks/handlers';
import { server } from '../../mocks/server';
import {
  createBodyMetric,
  deleteBodyMetric,
  getBodyMetrics,
  getBodyMetricsWithMeta,
  getBodyMetricTrends,
  getBodyMetricTrendsWithMeta,
  getLatestBodyMetric,
  getLatestBodyMetricWithMeta,
  getProgressFrequency,
  getProgressOverview,
  getWorkoutHistorySummary,
  patchBodyMetric,
  updateBodyMetric,
} from '../progress';

const passthrough = [
  ['getBodyMetrics', () => getBodyMetrics({ page: 1 }), 'get', '/weight-logs'],
  ['getLatestBodyMetric', getLatestBodyMetric, 'get', '/weight-progress'],
  ['getBodyMetricTrends', getBodyMetricTrends, 'get', '/weight-logs'],
  ['getProgressOverview', getProgressOverview, 'get', '/progress/overview'],
  ['getWorkoutHistorySummary', getWorkoutHistorySummary, 'get', '/history/workouts'],
  ['getProgressFrequency', getProgressFrequency, 'get', '/progress/frequency'],
  ['createBodyMetric', () => createBodyMetric({ w: 80 }), 'post', '/weight-logs'],
  ['updateBodyMetric', () => updateBodyMetric(5, { w: 80 }), 'put', '/weight-logs/5'],
  ['patchBodyMetric', () => patchBodyMetric(5, { w: 80 }), 'patch', '/weight-logs/5'],
  ['deleteBodyMetric', () => deleteBodyMetric(5), 'delete', '/weight-logs/5'],
];

const withMeta = [
  ['getBodyMetricsWithMeta', () => getBodyMetricsWithMeta({ page: 1 }), '/weight-logs'],
  ['getLatestBodyMetricWithMeta', getLatestBodyMetricWithMeta, '/weight-progress'],
  ['getBodyMetricTrendsWithMeta', getBodyMetricTrendsWithMeta, '/weight-logs'],
];

describe('progress service', () => {
  it.each(passthrough)('%s issues %s %s', async (name, invoke, method, path) => {
    server.use(rest[method](`${API}${path}`, (req, res, ctx) => res(ctx.json({ data: { ok: name } }))));
    await expect(invoke()).resolves.toEqual({ ok: name });
  });

  it.each(withMeta)('%s returns { data, serverDate }', async (name, invoke, path) => {
    server.use(rest.get(`${API}${path}`, (req, res, ctx) => res(ctx.json({ data: { ok: name } }))));
    const result = await invoke();
    expect(result.data).toEqual({ ok: name });
    expect(result).toHaveProperty('serverDate');
  });
});
