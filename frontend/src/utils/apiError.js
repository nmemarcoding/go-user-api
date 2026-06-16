const FALLBACK_MESSAGE = 'Something went wrong. Please try again.';

export const getApiErrorMessage = (error) => {
  const responseData = error?.response?.data;

  if (typeof responseData?.message === 'string' && responseData.message.trim()) {
    return responseData.message;
  }

  if (responseData?.errors && typeof responseData.errors === 'object') {
    const firstField = Object.keys(responseData.errors)[0];
    const firstError = responseData.errors[firstField]?.[0];

    if (firstError) {
      return firstError;
    }
  }

  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message;
  }

  return FALLBACK_MESSAGE;
};

export const getApiErrorDetails = (error) => ({
  status: error?.response?.status ?? null,
  message: getApiErrorMessage(error),
  errors: error?.response?.data?.errors ?? null,
});

export const isUnauthorizedError = (error) => error?.response?.status === 401;
export const isForbiddenError = (error) => error?.response?.status === 403;
export const isNotFoundError = (error) => error?.response?.status === 404;
export const isConflictError = (error) => error?.response?.status === 409;
