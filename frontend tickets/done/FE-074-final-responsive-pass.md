# Epic FE-016 — Performance and Production Hardening

## FE-074 — Final responsive pass
**Goal:** Confirm full mobile-first readiness.

**Frontend routes**
- All routes

**Backend endpoints used**
- All page endpoints

**Acceptance Criteria**
- Core flows work on small screens
- Desktop still looks polished
- No broken spacing or overflow issues


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.