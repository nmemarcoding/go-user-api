# Epic FE-005 — Authentication Screens

## FE-022 — Reset password page
**Goal:** Complete password reset using backend flow.

**Frontend route**
- `/reset-password`

**Backend endpoint used**
- `POST /auth/reset-password`

**Acceptance Criteria**
- Reads reset token/params correctly
- Sends correct payload
- Handles success and failure clearly


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.