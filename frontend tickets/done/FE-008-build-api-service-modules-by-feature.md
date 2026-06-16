# Epic FE-002 — API Layer and Auth Infrastructure

## FE-008 — Build API service modules by feature
**Goal:** Keep API logic modular and readable.

**Tasks**
- Create service files for auth
- Create service files for profile
- Create service files for dashboard
- Create service files for plans
- Create service files for workouts
- Create service files for progress/weight logs

**Service mapping**
- `services/auth.js`
- `services/profile.js`
- `services/dashboard.js`
- `services/plans.js`
- `services/workouts.js`
- `services/progress.js`

**Backend endpoints used**
- Auth:
  - `POST /auth/register`
  - `POST /auth/login`
  - `POST /auth/logout`
  - `POST /auth/refresh-token`
  - `POST /auth/forgot-password`
  - `POST /auth/reset-password`
  - `GET /auth/me`
- Profile:
  - `GET /profile`
  - `POST /profile`
  - `PUT /profile`
- Dashboard:
  - `GET /dashboard/me`
- Plans:
  - `GET /workout-plans`
  - `GET /workout-plans/:planId`
  - `GET /plan-statuses`
  - `GET /users/:userId/workout-plans`
- Workouts:
  - `GET /users/:userId/workout-sessions/today`
  - `GET /users/:userId/workout-sessions/upcoming`
  - `GET /users/:userId/workout-sessions/history`
  - `GET /workout-sessions/:sessionId`
  - `POST /workout-sessions/:sessionId/start`
  - `POST /workout-sessions/:sessionId/finish`
  - `POST /workout-sessions/:sessionId/cancel`
  - `POST /workout-sessions/:sessionId/skip`
  - `GET /workout-sessions/:sessionId/exercises`
  - `GET /workout-session-exercises/:sessionExerciseId`
  - `GET /workout-session-exercises/:sessionExerciseId/sets`
  - `PATCH /workout-set-logs/:setLogId`
  - `PATCH /workout-set-logs/:setLogId/status`
- Progress:
  - `GET /users/:userId/body-metrics`
  - `GET /users/:userId/body-metrics/latest`
  - `GET /users/:userId/body-metrics/trends`
  - `POST /users/:userId/body-metrics`
  - `PATCH /body-metrics/:metricId`
  - `DELETE /body-metrics/:metricId`

**Acceptance Criteria**
- API calls are grouped by feature
- Pages call service functions, not raw Axios directly


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.