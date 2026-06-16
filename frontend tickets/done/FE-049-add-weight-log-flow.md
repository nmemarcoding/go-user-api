# Epic FE-010 — Progress and Weight Logs

## FE-049 — Add weight log flow
**Goal:** Allow user to manually add a weight log.

**Frontend route**
- `/progress`

**Backend endpoints used**
- `POST /users/:userId/body-metrics`

**Important**
- Since the schema supports multiple body metrics, the frontend must send the exact payload the backend expects for body weight logs.
- Frontend developer must not guess metric field names; must use backend contract.

**Acceptance Criteria**
- Form matches backend request fields
- Successful create updates chart and recent logs
- Handles validation and error messages properly


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.