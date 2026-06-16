# Epic FE-010 — Progress and Weight Logs

## FE-046 — Fetch progress and weight log data
**Goal:** Load all data needed for progress tracking.

**Frontend route**
- `/progress`

**Backend endpoints used**
- `GET /users/:userId/body-metrics`
- `GET /users/:userId/body-metrics/latest`
- `GET /users/:userId/body-metrics/trends`

**Acceptance Criteria**
- Reads current weight, goal weight, and history from backend
- Handles empty logs safely


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.