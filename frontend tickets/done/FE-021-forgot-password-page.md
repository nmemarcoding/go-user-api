# Epic FE-005 — Authentication Screens

## FE-021 — Forgot password page
**Goal:** Start password reset flow if backend supports it.

**Frontend route**
- `/forgot-password`

**Backend endpoint used**
- `POST /auth/forgot-password`

**Acceptance Criteria**
- Sends correct request body
- Shows success confirmation state
- Shows backend error safely


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.