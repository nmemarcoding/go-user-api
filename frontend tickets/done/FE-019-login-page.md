# Epic FE-005 — Authentication Screens

## FE-019 — Login page
**Goal:** Allow user login using backend auth endpoint.

**Frontend route**
- `/login`

**Backend endpoint used**
- `POST /auth/login`

**Request expectation**
- Must use exact backend login payload
- Frontend must not rename fields

**Acceptance Criteria**
- Sends exact backend login payload
- Handles loading and invalid credential errors
- Stores returned session/token data correctly
- Redirects after success


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.