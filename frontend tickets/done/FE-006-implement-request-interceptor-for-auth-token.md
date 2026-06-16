# Epic FE-002 — API Layer and Auth Infrastructure

## FE-006 — Implement request interceptor for auth token
**Goal:** Automatically send access token on protected requests.

**Tasks**
- Read access token from chosen storage/state
- Attach `Authorization: Bearer <token>` header to protected requests

**Backend endpoints used**
- All protected endpoints:
  - `GET /auth/me`
  - `GET /profile`
  - `PUT /profile`
  - `GET /dashboard/me`
  - `GET /workout-plans`
  - `GET /users/:userId/workout-sessions/today`
  - `GET /users/:userId/body-metrics/latest`
  - and all other protected endpoints in this backlog

**Acceptance Criteria**
- Protected API calls automatically include the token
- Components do not manually attach tokens


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.