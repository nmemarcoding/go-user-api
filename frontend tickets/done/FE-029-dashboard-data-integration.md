# Epic FE-007 — Dashboard / Home

## FE-029 — Dashboard data integration
**Goal:** Aggregate the core information needed for home screen.

**Frontend route**
- `/`

**Backend endpoints used**
- `GET /dashboard/me`
- `GET /profile`
- `GET /users/:userId/workout-sessions/today`
- `GET /users/:userId/workout-sessions/upcoming`
- `GET /users/:userId/body-metrics/latest`
- `GET /users/:userId/workout-plans`

**Acceptance Criteria**
- Uses backend data accurately
- Handles partial data and missing-state scenarios


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.