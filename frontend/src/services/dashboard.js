import api from './api';
import { getResponseData } from './apiHelpers';

export const getDashboard = async () => {
  const response = await api.get('/dashboard');
  return getResponseData(response);
};

export const getDashboardWithMeta = async () => {
  const response = await api.get('/dashboard');

  return {
    data: getResponseData(response),
    serverDate: response.headers?.date || null,
  };
};
