# Epic FE-016 — Performance and Production Hardening

## FE-071 — Route-level lazy loading
**Goal:** Reduce initial bundle load.

**Frontend routes**
- All main routes

**Backend endpoints used**
- None directly

**Acceptance Criteria**
- Major routes are lazy loaded
- Loading fallback exists


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.