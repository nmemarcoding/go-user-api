import api from './api';
import { getResponseData } from './apiHelpers';

export const getTodayWorkoutSession = async () => {
  const response = await api.get('/workouts/current');
  return getResponseData(response);
};

export const getWorkoutHistory = async (params = {}) => {
  const response = await api.get('/workouts', { params });
  return getResponseData(response);
};

export const getUpcomingWorkoutSessions = async () => {
  const response = await api.get('/workouts');
  return getResponseData(response);
};

export const getWorkoutSession = async (workoutId) => {
  const response = await api.get(`/workouts/${workoutId}`);
  return getResponseData(response);
};

export const startWorkoutSession = async (payload) => {
  const response = await api.post('/workouts', payload);
  return getResponseData(response);
};

export const finishWorkoutSession = async (workoutId) => {
  const response = await api.post(`/workouts/${workoutId}/complete`);
  return getResponseData(response);
};

export const cancelWorkoutSession = async (workoutId) => {
  const response = await api.post(`/workouts/${workoutId}/abandon`);
  return getResponseData(response);
};

export const skipWorkoutSession = async (workoutId) => {
  const response = await api.post(`/workouts/${workoutId}/skip`);
  return getResponseData(response);
};

export const getWorkoutSessionExercises = async (workoutId) => {
  const response = await api.get(`/workouts/${workoutId}/exercises`);
  return getResponseData(response);
};

export const getWorkoutSessionExercise = async (workoutId, workoutExerciseId) => {
  const response = await api.get(`/workouts/${workoutId}/exercises/${workoutExerciseId}`);
  return getResponseData(response);
};

export const getWorkoutSessionExerciseSets = async (workoutId, workoutExerciseId) => {
  const response = await api.get(`/workouts/${workoutId}/exercises/${workoutExerciseId}/sets`);
  return getResponseData(response);
};

export const getWorkoutSessionProgress = async (workoutId) => {
  const response = await api.get(`/workouts/${workoutId}/progress`);
  return getResponseData(response);
};

export const getWorkoutSessionSummary = async (workoutId) => {
  const response = await api.get(`/workouts/${workoutId}/summary`);
  return getResponseData(response);
};

export const completeWorkoutSession = async (workoutId) => {
  const response = await api.post(`/workouts/${workoutId}/complete`);
  return getResponseData(response);
};

export const updateWorkoutSessionExerciseSet = async (workoutId, workoutExerciseId, setId, payload) => {
  const response = await api.patch(
    `/workouts/${workoutId}/exercises/${workoutExerciseId}/sets/${setId}`,
    payload
  );
  return getResponseData(response);
};

export const getExerciseStats = async () => {
  const response = await api.get('/exercise-stats?per_page=100');
  return getResponseData(response);
};

export const updateWorkoutSetLog = updateWorkoutSessionExerciseSet;
export const updateWorkoutSetLogStatus = updateWorkoutSessionExerciseSet;
