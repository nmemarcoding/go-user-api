# Epic FE-017 — Documentation for Handoff

## FE-079 — API integration notes
**Goal:** Record backend/frontend integration rules.

**Must document**
- auth token flow
- refresh token flow
- profile endpoints
- dashboard endpoints
- plans endpoints
- workout endpoints
- progress endpoints

**Core endpoints to document**
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/refresh-token`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `GET /auth/me`
- `GET /profile`
- `POST /profile`
- `PUT /profile`
- `GET /dashboard/me`
- `GET /workout-plans`
- `GET /workout-plans/:planId`
- `GET /users/:userId/workout-sessions/today`
- `GET /users/:userId/workout-sessions/upcoming`
- `GET /workout-sessions/:sessionId`
- `GET /workout-sessions/:sessionId/exercises`
- `GET /workout-session-exercises/:sessionExerciseId/sets`
- `GET /users/:userId/body-metrics`
- `GET /users/:userId/body-metrics/latest`
- `GET /users/:userId/body-metrics/trends`
- `POST /users/:userId/body-metrics`
- `PATCH /body-metrics/:metricId`
- `DELETE /body-metrics/:metricId`

**Acceptance Criteria**
- Token flow, base URL handling, and service-layer conventions are documented


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.