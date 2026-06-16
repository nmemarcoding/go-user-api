# Epic FE-010 — Progress and Weight Logs

## FE-048 — Weight history chart
**Goal:** Visualize weight change over time.

**Backend endpoints used**
- `GET /users/:userId/body-metrics/trends`
- fallback:
  - `GET /users/:userId/body-metrics`

**Acceptance Criteria**
- Chart is responsive
- Empty state shown if not enough data
- Data labels/dates are readable


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.