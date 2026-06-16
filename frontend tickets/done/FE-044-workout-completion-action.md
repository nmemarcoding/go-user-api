# Epic FE-009 — Workouts

## FE-044 — Workout completion action
**Goal:** Allow user to complete workout if backend supports tracking completion.

**Backend endpoints used**
- `POST /workout-sessions/:sessionId/start`
- `POST /workout-sessions/:sessionId/finish`
- optional:
  - `POST /workout-sessions/:sessionId/cancel`
  - `POST /workout-sessions/:sessionId/skip`
  - `PATCH /workout-sessions/:sessionId/status`

**Acceptance Criteria**
- Uses exact backend endpoint/payload
- Success feedback shown
- Dashboard reflects completed state afterward


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.