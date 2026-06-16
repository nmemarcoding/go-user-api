# Epic FE-010 — Progress and Weight Logs

## FE-050 — Recent weight logs list
**Goal:** Show latest entries in a simple list.

**Backend endpoints used**
- `GET /users/:userId/body-metrics`
- `GET /users/:userId/body-metrics/latest`

**Acceptance Criteria**
- Mobile-friendly display
- Reasonable formatting for dates and units


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.