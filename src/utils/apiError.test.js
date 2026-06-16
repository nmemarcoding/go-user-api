import {
  getApiErrorMessage,
  getApiErrorDetails,
  isUnauthorizedError,
  isForbiddenError,
  isNotFoundError,
  isConflictError,
} from './apiError';

describe('getApiErrorMessage', () => {
  it('should return message from response data', () => {
    const error = {
      response: {
        data: {
          message: 'User not found',
        },
      },
    };
    expect(getApiErrorMessage(error)).toBe('User not found');
  });

  it('should extract first error from errors object', () => {
    const error = {
      response: {
        data: {
          errors: {
            email: ['Invalid email format'],
            password: ['Password too short'],
          },
        },
      },
    };
    expect(getApiErrorMessage(error)).toBe('Invalid email format');
  });

  it('should return error message from error object', () => {
    const error = {
      message: 'Network Error',
    };
    expect(getApiErrorMessage(error)).toBe('Network Error');
  });

  it('should return fallback message for missing error', () => {
    const error = {};
    expect(getApiErrorMessage(error)).toBe('Something went wrong. Please try again.');
  });

  it('should ignore empty message strings', () => {
    const error = {
      response: {
        data: {
          message: '   ',
        },
      },
      message: 'Fallback message',
    };
    expect(getApiErrorMessage(error)).toBe('Fallback message');
  });

  it('should prefer response message over error message', () => {
    const error = {
      response: {
        data: {
          message: 'Response message',
        },
      },
      message: 'Error message',
    };
    expect(getApiErrorMessage(error)).toBe('Response message');
  });

  it('should handle null error', () => {
    expect(getApiErrorMessage(null)).toBe('Something went wrong. Please try again.');
  });

  it('should extract first error from nested errors array', () => {
    const error = {
      response: {
        data: {
          errors: {
            name: ['Name is required', 'Name is too short'],
          },
        },
      },
    };
    expect(getApiErrorMessage(error)).toBe('Name is required');
  });
});

describe('getApiErrorDetails', () => {
  it('should return complete error details', () => {
    const error = {
      response: {
        status: 400,
        data: {
          message: 'Validation error',
          errors: { email: ['Invalid email'] },
        },
      },
    };
    const details = getApiErrorDetails(error);
    expect(details.status).toBe(400);
    expect(details.message).toBe('Validation error');
    expect(details.errors).toEqual({ email: ['Invalid email'] });
  });

  it('should have null values for missing data', () => {
    const error = {};
    const details = getApiErrorDetails(error);
    expect(details.status).toBeNull();
    expect(details.message).toBe('Something went wrong. Please try again.');
    expect(details.errors).toBeNull();
  });

  it('should handle partial error data', () => {
    const error = {
      response: {
        status: 404,
      },
    };
    const details = getApiErrorDetails(error);
    expect(details.status).toBe(404);
    expect(details.errors).toBeNull();
  });
});

describe('isUnauthorizedError', () => {
  it('should return true for 401 status', () => {
    const error = {
      response: {
        status: 401,
      },
    };
    expect(isUnauthorizedError(error)).toBe(true);
  });

  it('should return false for other status codes', () => {
    expect(isUnauthorizedError({ response: { status: 400 } })).toBe(false);
    expect(isUnauthorizedError({ response: { status: 403 } })).toBe(false);
    expect(isUnauthorizedError({ response: { status: 500 } })).toBe(false);
  });

  it('should return false for missing response', () => {
    expect(isUnauthorizedError({})).toBe(false);
  });
});

describe('isForbiddenError', () => {
  it('should return true for 403 status', () => {
    const error = {
      response: {
        status: 403,
      },
    };
    expect(isForbiddenError(error)).toBe(true);
  });

  it('should return false for other status codes', () => {
    expect(isForbiddenError({ response: { status: 400 } })).toBe(false);
    expect(isForbiddenError({ response: { status: 401 } })).toBe(false);
  });
});

describe('isNotFoundError', () => {
  it('should return true for 404 status', () => {
    const error = {
      response: {
        status: 404,
      },
    };
    expect(isNotFoundError(error)).toBe(true);
  });

  it('should return false for other status codes', () => {
    expect(isNotFoundError({ response: { status: 400 } })).toBe(false);
    expect(isNotFoundError({ response: { status: 500 } })).toBe(false);
  });
});

describe('isConflictError', () => {
  it('should return true for 409 status', () => {
    const error = {
      response: {
        status: 409,
      },
    };
    expect(isConflictError(error)).toBe(true);
  });

  it('should return false for other status codes', () => {
    expect(isConflictError({ response: { status: 400 } })).toBe(false);
    expect(isConflictError({ response: { status: 500 } })).toBe(false);
  });
});
