import api from './api';
import { getResponseData } from './apiHelpers';

const normalizePagination = (data, fallbackPerPage) => ({
  currentPage: Number(data?.page ?? 1),
  totalPages: Number(data?.total_pages ?? 1),
  totalRecords: Number(data?.total ?? 0),
  perPage: Number(data?.per_page ?? fallbackPerPage),
});

export const getExercises = async (params = {}) => {
  const response = await api.get('/exercises', { params });
  const data = getResponseData(response) || {};
  return {
    items: Array.isArray(data.items) ? data.items : [],
    pagination: normalizePagination(data.pagination, Number(params?.per_page ?? 20)),
  };
};

export const getExercise = async (exerciseId) => {
  const response = await api.get(`/exercises/${exerciseId}`);
  return getResponseData(response);
};

export const createExercise = async (payload) => {
  const response = await api.post('/exercises', payload);
  return getResponseData(response);
};

export const updateExercise = async (exerciseId, payload) => {
  const response = await api.put(`/exercises/${exerciseId}`, payload);
  return getResponseData(response);
};

export const patchExercise = async (exerciseId, payload) => {
  const response = await api.patch(`/exercises/${exerciseId}`, payload);
  return getResponseData(response);
};

export const deleteExercise = async (exerciseId) => {
  const response = await api.delete(`/exercises/${exerciseId}`);
  return getResponseData(response);
};

const unwrapReferenceItems = (response) => getResponseData(response)?.items || [];

export const getMuscleGroups = async () => {
  const response = await api.get('/muscle-groups');
  return unwrapReferenceItems(response);
};

export const getEquipmentTypes = async () => {
  const response = await api.get('/equipment-types');
  return unwrapReferenceItems(response);
};

export const getDifficultyLevels = async () => {
  const response = await api.get('/exercise-difficulty-levels');
  return unwrapReferenceItems(response);
};

export const addExerciseMedia = async (exerciseId, payload) => {
  const response = await api.post(`/exercises/${exerciseId}/media`, payload);
  return getResponseData(response);
};

export const deleteExerciseMedia = async (exerciseId, mediaId) => {
  const response = await api.delete(`/exercises/${exerciseId}/media/${mediaId}`);
  return getResponseData(response);
};
