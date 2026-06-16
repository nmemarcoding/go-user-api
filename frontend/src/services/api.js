import axios from 'axios';
import { appConfig } from '../config/appConfig';
import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from './tokenStorage';
import { calibrateServerClock } from '../utils/serverClock';

const MUTATION_METHODS = new Set(['post', 'put', 'patch']);

// Find a timestamp the server just generated (created_at on create, updated_at
// on update), checking the entity and one level of nested objects.
const findFreshTimestamp = (body, method) => {
  if (!body || typeof body !== 'object') {
    return null;
  }
  const fields = method === 'post' ? ['created_at', 'updated_at'] : ['updated_at', 'created_at'];
  const pick = (obj) => {
    if (!obj || typeof obj !== 'object') {
      return null;
    }
    return fields.map((field) => obj[field]).find((value) => typeof value === 'string') || null;
  };

  const direct = pick(body);
  if (direct) {
    return direct;
  }
  for (const key of Object.keys(body)) {
    const child = body[key];
    if (child && typeof child === 'object' && !Array.isArray(child)) {
      const nested = pick(child);
      if (nested) {
        return nested;
      }
    }
  }
  return null;
};

const api = axios.create({
  baseURL: appConfig.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

const refreshClient = axios.create({
  baseURL: appConfig.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => {
    // Opportunistically learn the server's UTC offset from mutation responses
    // (true UTC from the Date header vs the server's freshly-set timestamp).
    try {
      const method = response.config?.method?.toLowerCase();
      const dateHeader = response.headers?.date;
      if (dateHeader && MUTATION_METHODS.has(method)) {
        const fresh = findFreshTimestamp(response.data?.data, method);
        if (fresh) {
          calibrateServerClock(dateHeader, fresh);
        }
      }
    } catch {
      /* never let calibration interfere with a response */
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || '';
    const shouldAttemptRefresh =
      status === 401 &&
      !originalRequest?._retry &&
      !requestUrl.includes('/auth/login') &&
      !requestUrl.includes('/auth/register') &&
      !requestUrl.includes('/auth/forgot-password') &&
      !requestUrl.includes('/auth/reset-password') &&
      !requestUrl.includes('/auth/refresh');

    if (!shouldAttemptRefresh) {
      if (status === 401) {
        clearAuthSession();
        if (window.location.pathname !== '/login') {
          window.location.assign('/login');
        }
      }
      return Promise.reject(error);
    }

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearAuthSession();
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const response = await refreshClient.post('/auth/refresh', {
        refresh_token: refreshToken,
      });
      const refreshedData = response.data?.data || {};
      const newAccessToken = refreshedData.access_token;
      const newRefreshToken = refreshedData.refresh_token;

      if (newAccessToken) {
        setAccessToken(newAccessToken);
      }

      if (newRefreshToken) {
        setRefreshToken(newRefreshToken);
      }

      originalRequest.headers.Authorization = `Bearer ${newAccessToken || getAccessToken()}`;
      return api(originalRequest);
    } catch (refreshError) {
      clearAuthSession();
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
      return Promise.reject(refreshError);
    }
  }
);

export default api;
