import publicApi from './publicApi';
import { getResponseData } from './apiHelpers';

const unwrapItems = (response) => getResponseData(response)?.items || [];
const normalizePagination = (data, fallbackPerPage) => ({
  currentPage: Number(data?.page ?? 1),
  totalPages: Number(data?.total_pages ?? 1),
  totalRecords: Number(data?.total ?? 0),
  perPage: Number(data?.per_page ?? fallbackPerPage),
});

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

  return query;
};

export const getPublicWorkoutPlan = async (planId) => {
  const response = await publicApi.get(`/plans/${planId}`);
  return getResponseData(response);
};

export const getPublicWorkoutPlans = async (params = {}) => {
  const response = await publicApi.get('/plans', { params: buildPlanListParams(params) });
  const data = getResponseData(response) || {};

  return {
    items: Array.isArray(data.items) ? data.items : [],
    pagination: normalizePagination(data.pagination, Number(params?.per_page ?? 20)),
  };
};

export const getPublicWorkoutPlanDays = async (planId) => {
  const response = await publicApi.get(`/plans/${planId}/days`);
  return unwrapItems(response);
};

export const getPublicWorkoutPlanDayExercises = async (planId, dayId) => {
  const response = await publicApi.get(`/plans/${planId}/days/${dayId}/exercises`);
  return unwrapItems(response);
};

export const getPublicWorkoutPlanDayExerciseSets = async (planId, dayId, exerciseId) => {
  const response = await publicApi.get(`/plans/${planId}/days/${dayId}/exercises/${exerciseId}/sets`);
  return getResponseData(response) || { items: [] };
};
