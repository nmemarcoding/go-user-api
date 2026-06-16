# Epic FE-009 — Workouts

## FE-041 — Fetch current/today workout data
**Goal:** Load today’s workout based on active plan and selected days.

**Frontend route**
- `/workout`

**Backend endpoints used**
- `GET /users/:userId/workout-sessions/today`
- `GET /users/:userId/workout-sessions/upcoming`
- `GET /workout-sessions/:sessionId`

**Acceptance Criteria**
- Correct workout is displayed when available
- Rest day state is handled cleanly


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.