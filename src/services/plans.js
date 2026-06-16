import api from './api';
import { getResponseData } from './apiHelpers';

const normalizePagination = (data, fallbackPerPage) => ({
  currentPage: Number(data?.page ?? 1),
  totalPages: Number(data?.total_pages ?? 1),
  totalRecords: Number(data?.total ?? 0),
  perPage: Number(data?.per_page ?? fallbackPerPage),
});

const unwrapItems = (response) => getResponseData(response)?.items || [];

const buildPlanListParams = (params = {}) => {
  const query = {};

  if (params.page != null) {
    query.page = params.page;
  }
  if (params.per_page != null) {
    query.per_page = params.per_page;
  }
  if (params.category_id) {
    query.category_id = params.category_id;
  }
  if (params.days_per_week) {
    query.days_per_week = params.days_per_week;
  }
  if (params.difficulty_level_id) {
    query.difficulty_level_id = params.difficulty_level_id;
  }
  if (params.is_active != null && params.is_active !== '') {
    query.is_active = params.is_active;
  }

  return query;
};

export const getPlanCategories = async () => {
  const response = await api.get('/plan-categories');
  return unwrapItems(response);
};

export const getWorkoutPlans = async (params = {}) => {
  const response = await api.get('/plans', { params: buildPlanListParams(params) });
  const data = getResponseData(response) || {};

  return {
    items: Array.isArray(data.items) ? data.items : [],
    pagination: normalizePagination(data.pagination, Number(params?.per_page ?? 20)),
  };
};

export const getWorkoutPlan = async (planId) => {
  const response = await api.get(`/plans/${planId}`);
  return getResponseData(response);
};

export const createWorkoutPlan = async (payload) => {
  const response = await api.post('/plans', payload);
  return getResponseData(response);
};

export const updateWorkoutPlan = async (planId, payload) => {
  const response = await api.put(`/plans/${planId}`, payload);
  return getResponseData(response);
};

export const patchWorkoutPlan = async (planId, payload) => {
  const response = await api.patch(`/plans/${planId}`, payload);
  return getResponseData(response);
};

export const deleteWorkoutPlan = async (planId) => {
  const response = await api.delete(`/plans/${planId}`);
  return getResponseData(response);
};

export const getWorkoutPlanDays = async (planId) => {
  const response = await api.get(`/plans/${planId}/days`);
  return unwrapItems(response);
};

export const getWorkoutPlanDay = async (planId, planDayId) => {
  const response = await api.get(`/plans/${planId}/days/${planDayId}`);
  return getResponseData(response);
};

export const createWorkoutPlanDay = async (planId, payload) => {
  const response = await api.post(`/plans/${planId}/days`, payload);
  return getResponseData(response);
};

export const updateWorkoutPlanDay = async (planId, dayId, payload) => {
  const response = await api.put(`/plans/${planId}/days/${dayId}`, payload);
  return getResponseData(response);
};

export const patchWorkoutPlanDay = async (planId, dayId, payload) => {
  const response = await api.patch(`/plans/${planId}/days/${dayId}`, payload);
  return getResponseData(response);
};

export const deleteWorkoutPlanDay = async (planId, dayId) => {
  const response = await api.delete(`/plans/${planId}/days/${dayId}`);
  return getResponseData(response);
};

export const getWorkoutPlanDayExercises = async (planId, planDayId) => {
  const response = await api.get(`/plans/${planId}/days/${planDayId}/exercises`);
  return unwrapItems(response);
};

export const createWorkoutPlanDayExercise = async (planId, dayId, payload) => {
  const response = await api.post(`/plans/${planId}/days/${dayId}/exercises`, payload);
  return getResponseData(response);
};

export const updateWorkoutPlanDayExercise = async (planId, dayId, exId, payload) => {
  const response = await api.put(`/plans/${planId}/days/${dayId}/exercises/${exId}`, payload);
  return getResponseData(response);
};

export const patchWorkoutPlanDayExercise = async (planId, dayId, exId, payload) => {
  const response = await api.patch(`/plans/${planId}/days/${dayId}/exercises/${exId}`, payload);
  return getResponseData(response);
};

export const deleteWorkoutPlanDayExercise = async (planId, dayId, exId) => {
  const response = await api.delete(`/plans/${planId}/days/${dayId}/exercises/${exId}`);
  return getResponseData(response);
};

export const reorderWorkoutPlanDayExercises = async (planId, dayId, payload) => {
  const response = await api.post(`/plans/${planId}/days/${dayId}/exercises/reorder`, payload);
  return getResponseData(response);
};

export const getWorkoutPlanDayExerciseSets = async (planId, dayId, exId) => {
  const response = await api.get(`/plans/${planId}/days/${dayId}/exercises/${exId}/sets`);
  return getResponseData(response) || { items: [] };
};

export const getWorkoutPlanDayExerciseSet = async (planId, dayId, exId, setId) => {
  const response = await api.get(`/plans/${planId}/days/${dayId}/exercises/${exId}/sets/${setId}`);
  return getResponseData(response);
};

export const createWorkoutPlanDayExerciseSet = async (planId, dayId, exId, payload) => {
  const response = await api.post(`/plans/${planId}/days/${dayId}/exercises/${exId}/sets`, payload);
  return getResponseData(response);
};

export const updateWorkoutPlanDayExerciseSet = async (planId, dayId, exId, setId, payload) => {
  const response = await api.put(`/plans/${planId}/days/${dayId}/exercises/${exId}/sets/${setId}`, payload);
  return getResponseData(response);
};

export const patchWorkoutPlanDayExerciseSet = async (planId, dayId, exId, setId, payload) => {
  const response = await api.patch(`/plans/${planId}/days/${dayId}/exercises/${exId}/sets/${setId}`, payload);
  return getResponseData(response);
};

export const deleteWorkoutPlanDayExerciseSet = async (planId, dayId, exId, setId) => {
  const response = await api.delete(`/plans/${planId}/days/${dayId}/exercises/${exId}/sets/${setId}`);
  return getResponseData(response);
};

export const getCurrentPlan = async () => {
  const response = await api.get('/my-plans/current');
  return getResponseData(response);
};

export const getTodayWorkoutStatus = async () => {
  const response = await api.get('/my-plans/current/today');
  return getResponseData(response);
};

export const getCurrentPlanWeek = async () => {
  const response = await api.get('/my-plans/current/week');
  return getResponseData(response);
};

export const getMyPlans = async () => {
  const response = await api.get('/my-plans');
  return getResponseData(response);
};

export const createMyPlanEnrollment = async (payload) => {
  const response = await api.post('/my-plans', payload);
  return getResponseData(response);
};

export const getMyPlanSchedule = async (enrollmentId) => {
  const response = await api.get(`/my-plans/${enrollmentId}/schedule`);
  return getResponseData(response);
};

export const createMyPlanSchedule = async (enrollmentId, payload) => {
  const response = await api.post(`/my-plans/${enrollmentId}/schedule`, payload);
  return getResponseData(response);
};

export const replaceMyPlanSchedule = async (enrollmentId, payload) => {
  const response = await api.put(`/my-plans/${enrollmentId}/schedule`, payload);
  return getResponseData(response);
};

export const cancelMyPlanEnrollment = async (enrollmentId) => {
  const response = await api.post(`/my-plans/${enrollmentId}/cancel`);
  return getResponseData(response);
};
