# Epic FE-005 — Authentication Screens

## FE-023 — Logout flow
**Goal:** Clear session cleanly.

**Backend endpoint used**
- `POST /auth/logout`

**Acceptance Criteria**
- Clears stored auth/session data
- Calls backend logout if required
- Redirects to login
- User cannot access protected routes afterward


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.