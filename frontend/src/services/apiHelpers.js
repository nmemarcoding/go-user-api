export const getResponseData = (response) => response?.data?.data ?? null;

export const getResponseMessage = (response) => response?.data?.message || '';
