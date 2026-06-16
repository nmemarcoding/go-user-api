# Epic FE-016 — Performance and Production Hardening

## FE-076 — Production env and deployment readiness
**Goal:** Prepare app for production release.

**Backend endpoints used**
- All, via central API base URL

**Acceptance Criteria**
- Production build succeeds
- No hardcoded dev-only configuration remains


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.