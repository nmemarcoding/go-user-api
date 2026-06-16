import api from './api';
import { getResponseData } from './apiHelpers';
import { clearAuthSession, setAccessToken, setRefreshToken } from './tokenStorage';

export const login = async (payload) => {
  const response = await api.post('/auth/login', payload);
  const data = getResponseData(response);

  if (data?.token) {
    setAccessToken(data.token);
  }

  if (data?.refresh_token) {
    setRefreshToken(data.refresh_token);
  }

  return data;
};

export const register = async (payload) => {
  const response = await api.post('/auth/register', payload);
  return getResponseData(response);
};

export const logout = async (refreshToken) => {
  try {
    const response = await api.post('/auth/logout', {
      refresh_token: refreshToken,
    });
    return getResponseData(response);
  } finally {
    clearAuthSession();
  }
};

export const refreshSession = async (refreshToken) => {
  const response = await api.post('/auth/refresh', {
    refresh_token: refreshToken,
  });
  const data = getResponseData(response);

  if (data?.access_token) {
    setAccessToken(data.access_token);
  }

  if (data?.refresh_token) {
    setRefreshToken(data.refresh_token);
  }

  return data;
};

export const forgotPassword = async (payload) => {
  const response = await api.post('/auth/forgot-password', payload);
  return getResponseData(response);
};

export const resetPassword = async (payload) => {
  const response = await api.post('/auth/reset-password', payload);
  return getResponseData(response);
};

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return getResponseData(response);
};
