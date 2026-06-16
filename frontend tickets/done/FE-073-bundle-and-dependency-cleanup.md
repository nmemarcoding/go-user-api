# Epic FE-016 — Performance and Production Hardening

## FE-073 — Bundle and dependency cleanup
**Goal:** Keep the app lightweight.

**Backend endpoints used**
- None

**Acceptance Criteria**
- No unused packages
- No dead components/services
- Dependency list is reasonable


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.