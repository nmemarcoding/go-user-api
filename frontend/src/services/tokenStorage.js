export const TOKEN_STORAGE_KEY = 'workout_app_access_token';
export const REFRESH_TOKEN_STORAGE_KEY = 'workout_app_refresh_token';

export const getAccessToken = () => localStorage.getItem(TOKEN_STORAGE_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);

export const setAccessToken = (token) => {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
};

export const setRefreshToken = (token) => {
  localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, token);
};

export const clearAccessToken = () => {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
};

export const clearRefreshToken = () => {
  localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
};

export const clearAuthSession = () => {
  clearAccessToken();
  clearRefreshToken();
};
