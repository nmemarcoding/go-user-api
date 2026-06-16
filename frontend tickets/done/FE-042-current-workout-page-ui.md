# Epic FE-009 — Workouts

## FE-042 — Current workout page UI
**Goal:** Build the main workout execution screen.

**Frontend route**
- `/workout`

**Backend endpoints used**
- `GET /users/:userId/workout-sessions/today`
- `GET /workout-sessions/:sessionId`
- `GET /workout-sessions/:sessionId/exercises`

**Acceptance Criteria**
- Shows workout title/date if available
- Shows exercise list in readable order
- Minimal UI with good spacing


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.