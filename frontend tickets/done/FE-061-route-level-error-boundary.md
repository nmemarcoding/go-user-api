# Epic FE-013 — Error Boundaries and Reliability

## FE-061 — Route-level error boundary
**Goal:** Prevent single-page crashes from taking down the app shell.

**Backend endpoints used**
- None directly

**Acceptance Criteria**
- Error boundary catches rendering failures
- User sees safe fallback state


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.