# Epic FE-007 — Dashboard / Home

## FE-031 — Today workout status card
**Goal:** Show whether user has workout today.

**Backend endpoints used**
- `GET /users/:userId/workout-sessions/today`
- fallback if needed: `GET /users/:userId/workout-sessions/upcoming`

**Acceptance Criteria**
- Shows workout available state
- Shows rest day state when no workout exists
- Links to current workout page when relevant


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.