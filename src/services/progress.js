import api from './api';
import { getResponseData } from './apiHelpers';

export const getBodyMetrics = async (params = {}) => {
  const response = await api.get('/weight-logs', { params });
  return getResponseData(response);
};

export const getBodyMetricsWithMeta = async (params = {}) => {
  const response = await api.get('/weight-logs', { params });

  return {
    data: getResponseData(response),
    serverDate: response.headers?.date || null,
  };
};

export const getLatestBodyMetric = async () => {
  const response = await api.get('/weight-progress');
  return getResponseData(response);
};

export const getLatestBodyMetricWithMeta = async () => {
  const response = await api.get('/weight-progress');

  return {
    data: getResponseData(response),
    serverDate: response.headers?.date || null,
  };
};

export const getBodyMetricTrends = async () => {
  const response = await api.get('/weight-logs', {
    params: {
      page: 1,
      per_page: 20,
      sort: 'asc',
    },
  });
  return getResponseData(response);
};

export const getBodyMetricTrendsWithMeta = async () => {
  const response = await api.get('/weight-logs', {
    params: {
      page: 1,
      per_page: 20,
      sort: 'desc',
    },
  });

  return {
    data: getResponseData(response),
    serverDate: response.headers?.date || null,
  };
};

export const getProgressOverview = async () => {
  const response = await api.get('/progress/overview');
  return getResponseData(response);
};

export const getWorkoutHistorySummary = async () => {
  const response = await api.get('/history/workouts');
  return getResponseData(response);
};

export const getProgressFrequency = async () => {
  const response = await api.get('/progress/frequency');
  return getResponseData(response);
};

export const createBodyMetric = async (payload) => {
  const response = await api.post('/weight-logs', payload);
  return getResponseData(response);
};

export const updateBodyMetric = async (metricId, payload) => {
  const response = await api.put(`/weight-logs/${metricId}`, payload);
  return getResponseData(response);
};

export const patchBodyMetric = async (metricId, payload) => {
  const response = await api.patch(`/weight-logs/${metricId}`, payload);
  return getResponseData(response);
};

export const deleteBodyMetric = async (metricId) => {
  const response = await api.delete(`/weight-logs/${metricId}`);
  return getResponseData(response);
};
