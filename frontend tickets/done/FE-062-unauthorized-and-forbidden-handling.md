# Epic FE-013 — Error Boundaries and Reliability

## FE-062 — Unauthorized and forbidden handling
**Goal:** Respect backend auth and permissions.

**Backend endpoints used**
- Any protected endpoint that can return `401` or `403`
- especially:
  - `GET /auth/me`
  - `GET /profile`
  - `GET /dashboard/me`
  - `GET /workout-plans`
  - `GET /users/:userId/workout-sessions/today`

**Acceptance Criteria**
- 401 leads to refresh or logout flow correctly
- 403 shows clear forbidden state


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.