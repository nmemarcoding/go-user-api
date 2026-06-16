# API Integration Guide

This document explains how the frontend integrates with the backend API, including token management, error handling, and request/response contracts.

## Backend API Base

**Base URL (configured in `.env`):**
```
REACT_APP_API_BASE_URL=http://localhost:8080
```

All endpoints are relative to this base URL.

## Centralized API Client

**Location:** `src/services/api.js`

All API requests must go through the centralized Axios instance:

```javascript
import api from './services/api';

// GET request
const response = await api.get('/users');

// POST request
const response = await api.post('/auth/login', { email, password });

// PUT request
const response = await api.put('/users/1', { name: 'John' });

// DELETE request
const response = await api.delete('/users/1');

// PATCH request
const response = await api.patch('/users/1', { status: 'active' });
```

## Authentication Flow

### Token Management

**Location:** `src/services/tokenStorage.js`

- Access Token: Short-lived (24 hours), stored in localStorage
- Refresh Token: Long-lived, stored in localStorage
- Both automatically included in API requests via Axios interceptors

### Login Flow

```javascript
import { login } from './services/auth';
import useAuthStore from './store/authStore';

const handleLogin = async (email, password) => {
  try {
    const data = await login({ email, password });
    // Token automatically stored by login() service
    // Auth store updated with user data and tokens
    useAuthStore().setSession({ user: data.user });
  } catch (error) {
    const message = getApiErrorMessage(error);
    // Show error to user
  }
};
```

### Token Refresh

**Automatic token refresh** happens when:
1. 401 response received (unauthorized)
2. Axios interceptor attempts refresh with refresh token
3. New access token obtained and request retried
4. If refresh fails, user logged out

No manual refresh needed - it's handled transparently.

### Logout Flow

```javascript
import { logout } from './services/auth';
import useAuthStore from './store/authStore';

const handleLogout = async () => {
  const refreshToken = useAuthStore().refreshToken;
  await logout(refreshToken);
  // User cleared, tokens removed, redirected to login
};
```

## API Response Structure

All responses follow this structure:

```javascript
{
  data: {
    data: { /* actual response data */ },
    message: "Optional message",
    errors: { /* validation errors */ }
  }
}
```

**Extract response data:**
```javascript
import { getResponseData } from './services/apiHelpers';

const response = await api.get('/endpoint');
const data = getResponseData(response); // Gets response.data.data
```

## Endpoints by Feature

### Auth

**POST /auth/register**
- Body: `{ email, password, first_name, last_name }`
- Response: User object (without tokens)
- Used for: User registration

**POST /auth/login**
- Body: `{ email, password }`
- Response: `{ token: "JWT", refresh_token: "...", user: {...} }`
- Used for: User login, token generation

**POST /auth/logout**
- Body: `{ refresh_token: "..." }`
- Response: `{ message: "Logged out" }`
- Used for: Invalidate refresh token, end session

**GET /auth/me**
- Response: Current user object
- Used for: Get logged-in user data, session bootstrap
- Requires: Access token

**POST /auth/refresh-token**
- Body: `{ refresh_token: "..." }`
- Response: `{ access_token: "...", refresh_token: "..." }`
- Used for: Refresh expired access token
- Automatic via interceptor

**POST /auth/forgot-password**
- Body: `{ email }`
- Response: `{ message: "Reset link sent" }`
- Used for: Initiate password reset

**POST /auth/reset-password**
- Body: `{ token: "reset-token", password: "new-password" }`
- Response: `{ message: "Password reset" }`
- Used for: Complete password reset

### Profile

**GET /profile**
- Response: User profile object
- Used for: Load user profile data
- Requires: Access token

**POST /profile**
- Body: Profile fields (first_name, last_name, height_value, height_unit, etc)
- Response: Updated profile object
- Used for: Create/initialize profile
- Requires: Access token

**PUT /profile**
- Body: Profile fields to update
- Response: Updated profile object
- Used for: Update existing profile
- Requires: Access token

### Dashboard

**GET /dashboard/me**
- Response: `{ total_workouts, next_workout, recent_sessions: [...] }`
- Used for: Home/dashboard overview
- Requires: Access token

### Workout Plans

**GET /workout-plans**
- Response: Array of workout plans
- Query: `?status=active`
- Used for: List available plans
- Requires: Access token

**GET /workout-plans/:planId**
- Response: Full plan details with weeks
- Used for: Load plan details
- Requires: Access token

**GET /workout-plans/:planId/weeks**
- Response: Array of plan weeks
- Used for: Get weeks in a plan

**GET /workout-plan-weeks/:planWeekId**
- Response: Week object with days
- Used for: Get week details

**GET /workout-plan-weeks/:planWeekId/days**
- Response: Array of plan days

**GET /workout-plan-days/:planDayId/exercises**
- Response: Array of exercises in the day
- Used for: Get exercises for a day

### Workout Sessions

**GET /users/:userId/workout-sessions/today**
- Response: Array of today's sessions
- Used for: Load today's workouts

**GET /users/:userId/workout-sessions/upcoming**
- Response: Array of upcoming sessions
- Used for: Load future workouts

**GET /users/:userId/workout-sessions/history**
- Response: Array of past sessions
- Query: `?limit=10&offset=0` (pagination)
- Used for: Load workout history

**GET /workout-sessions/:sessionId**
- Response: Complete session with exercises
- Used for: Load session details

**POST /workout-sessions/:sessionId/start**
- Response: `{ message: "Session started" }`
- Used for: Start a workout session

**POST /workout-sessions/:sessionId/finish**
- Response: `{ message: "Session finished" }`
- Used for: Complete a workout

**POST /workout-sessions/:sessionId/cancel**
- Response: `{ message: "Session cancelled" }`
- Used for: Cancel an active session

**POST /workout-sessions/:sessionId/skip**
- Response: `{ message: "Session skipped" }`
- Used for: Skip upcoming session

**PATCH /workout-sessions/:sessionId/status**
- Body: `{ status: "active|completed|cancelled" }`
- Response: Updated session
- Used for: Update session status

**GET /workout-sessions/:sessionId/exercises**
- Response: Array of session exercises with sets

**GET /workout-session-exercises/:sessionExerciseId**
- Response: Exercise details with sets

**GET /workout-session-exercises/:sessionExerciseId/sets**
- Response: Array of set logs

**PATCH /workout-set-logs/:setLogId**
- Body: `{ reps: 10, weight: 65, duration: 45 }`
- Response: Updated set log
- Used for: Record completed set

**PATCH /workout-set-logs/:setLogId/status**
- Body: `{ status: "completed|skipped" }`
- Response: Updated set
- Used for: Mark set as completed/skipped

### Body Metrics / Progress

**GET /users/:userId/body-metrics**
- Response: Array of all body metric entries
- Query: `?limit=10` (pagination)
- Used for: Load weight history

**GET /users/:userId/body-metrics/latest**
- Response: Most recent metric entry
- Used for: Display latest weight

**GET /users/:userId/body-metrics/trends**
- Response: `{ trend: "up|down|stable", average: 75.5 }`
- Used for: Show weight trends/charts

**POST /users/:userId/body-metrics**
- Body: `{ value: 75.5, recorded_on: "2024-04-26" }`
- Response: Created metric entry
- Used for: Log weight

**PATCH /body-metrics/:metricId**
- Body: `{ value: 75.8, recorded_on: "2024-04-26" }`
- Response: Updated metric
- Used for: Edit weight entry

**DELETE /body-metrics/:metricId**
- Response: `{ message: "Deleted" }`
- Used for: Remove weight entry

## Error Handling

**HTTP Status Codes:**
- `200`: Success
- `201`: Created
- `400`: Bad request (validation errors)
- `401`: Unauthorized (token invalid/expired)
- `403`: Forbidden (no permission)
- `404`: Not found
- `409`: Conflict (duplicate email, etc)
- `500`: Server error

**Error Response Structure:**
```javascript
{
  response: {
    status: 400,
    data: {
      message: "Validation failed",
      errors: {
        email: ["Email is required", "Email must be valid"],
        password: ["Password must be 8+ characters"]
      }
    }
  }
}
```

**Error Handling Utility:**
```javascript
import {
  getApiErrorMessage,
  getApiErrorDetails,
  isUnauthorizedError,
  isForbiddenError,
  isNotFoundError,
  isConflictError
} from './utils/apiError';

try {
  await api.post('/endpoint', data);
} catch (error) {
  if (isUnauthorizedError(error)) {
    // Handle 401 - user will be auto-logged out
  } else if (isConflictError(error)) {
    // Handle 409 - email exists, etc
  }
  
  const message = getApiErrorMessage(error);
  const details = getApiErrorDetails(error);
  console.log(details); // { status: 400, message: "...", errors: {...} }
}
```

## Request Headers

Automatically added by Axios:
- `Authorization: Bearer <access_token>` (for protected routes)
- `Content-Type: application/json`

No manual header management needed.

## Request/Response Examples

### Login Request
```javascript
await api.post('/auth/login', {
  email: 'user@example.com',
  password: 'password123'
});

// Response
{
  data: {
    data: {
      token: 'eyJhbGc...',
      refresh_token: 'eyJhbGc...',
      user: {
        id: 1,
        email: 'user@example.com',
        first_name: 'John',
        last_name: 'Doe'
      }
    }
  }
}
```

### Profile Update Request
```javascript
await api.put('/profile', {
  first_name: 'Jane',
  last_name: 'Smith',
  height_value: 170,
  height_unit: 'cm'
});

// Response
{
  data: {
    data: {
      id: 1,
      email: 'user@example.com',
      first_name: 'Jane',
      last_name: 'Smith',
      height_value: 170,
      height_unit: 'cm'
    }
  }
}
```

### Error Response
```javascript
// Bad request with validation errors
{
  response: {
    status: 400,
    data: {
      message: 'Validation failed',
      errors: {
        email: ['Email is required'],
        password: ['Password must be 8+ characters']
      }
    }
  }
}
```

## Service Functions

Pre-built service functions for common operations:

```javascript
import {
  login, register, logout,
  getCurrentUser, refreshSession,
  forgotPassword, resetPassword
} from './services/auth';

import {
  getProfile, updateProfile
} from './services/profile';

import {
  getDashboard
} from './services/dashboard';

import {
  getWorkoutPlans, getPlanDetails,
  getWorkoutSessions, startSession,
  finishSession, updateSetLog
} from './services/workouts';

import {
  getBodyMetrics, createMetric,
  updateMetric, deleteMetric
} from './services/progress';
```

## Common Integration Patterns

### Load Data on Mount
```javascript
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);

useEffect(() => {
  api.get('/endpoint')
    .then(res => {
      setData(getResponseData(res));
      setError(null);
    })
    .catch(err => {
      setError(getApiErrorMessage(err));
    })
    .finally(() => setLoading(false));
}, []);
```

### Form Submission
```javascript
const [isSubmitting, setIsSubmitting] = useState(false);
const [error, setError] = useState(null);

const handleSubmit = async (formData) => {
  setIsSubmitting(true);
  try {
    await api.post('/endpoint', formData);
    // Success - redirect or show success message
  } catch (err) {
    setError(getApiErrorMessage(err));
  } finally {
    setIsSubmitting(false);
  }
};
```

### Auth Store Integration
```javascript
const user = useAuthStore().user;
const isAuthenticated = useAuthStore().isAuthenticated;

// Always use auth store for auth state
// Never manage tokens manually
```

---

For endpoint details not listed here, refer to the backend API documentation or check the backend code.
