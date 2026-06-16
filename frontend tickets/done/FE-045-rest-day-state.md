# Epic FE-009 — Workouts

## FE-045 — Rest day state
**Goal:** Make non-workout days feel intentional, not broken.

**Backend endpoints used**
- `GET /users/:userId/workout-sessions/today`
- `GET /users/:userId/workout-sessions/upcoming`

**Acceptance Criteria**
- Shows rest-day message
- Optionally shows next scheduled workout day if data exists


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.