# Epic FE-003 — Global State and Session Management

## FE-011 — Implement session bootstrap on app load
**Goal:** Restore user session cleanly on refresh.

**Tasks**
- Read stored auth/token data
- Validate session state
- Refresh if needed based on backend flow
- Show splash/loading state while bootstrapping

**Backend endpoints used**
- `GET /auth/me`
- `POST /auth/refresh-token`

**Acceptance Criteria**
- Browser refresh does not break session unexpectedly
- App does not flash protected content to logged-out users


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.