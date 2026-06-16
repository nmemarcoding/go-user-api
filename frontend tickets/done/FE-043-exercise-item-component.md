# Epic FE-009 — Workouts

## FE-043 — Exercise item component
**Goal:** Standardize exercise display.

**Backend endpoints used**
- `GET /workout-sessions/:sessionId/exercises`
- `GET /workout-session-exercises/:sessionExerciseId`
- `GET /workout-session-exercises/:sessionExerciseId/sets`

**Acceptance Criteria**
- All exercises use same reusable item component


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.