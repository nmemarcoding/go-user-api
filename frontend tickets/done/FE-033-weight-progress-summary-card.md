# Epic FE-007 — Dashboard / Home

## FE-033 — Weight progress summary card
**Goal:** Show high-level progress without overloading the dashboard.

**Backend endpoints used**
- `GET /users/:userId/body-metrics/latest`
- optional trend source: `GET /users/:userId/body-metrics/trends`

**Acceptance Criteria**
- Displays current weight, goal weight, or meaningful fallback state
- Keeps visuals minimal


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.