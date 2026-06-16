# Epic FE-010 — Progress and Weight Logs

## FE-051 — Goal progress calculation display
**Goal:** Present progress toward goal weight in a user-friendly way.

**Backend endpoints used**
- `GET /profile`
- `GET /users/:userId/body-metrics/latest`
- `GET /users/:userId/body-metrics/trends`

**Acceptance Criteria**
- Uses backend data accurately
- Shows useful fallback when data is incomplete


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.