import api from './api';
import { getResponseData } from './apiHelpers';

export const getProfile = async () => {
  const response = await api.get('/profile');
  return getResponseData(response);
};

export const createProfile = async (payload) => {
  const response = await api.post('/profile', payload);
  return getResponseData(response);
};

export const updateProfile = async (payload) => {
  const response = await api.put('/profile', payload);
  return getResponseData(response);
};

export const patchProfile = async (payload) => {
  const response = await api.patch('/profile', payload);
  return getResponseData(response);
};

export const deleteProfile = async () => {
  const response = await api.delete('/profile');
  return getResponseData(response);
};
