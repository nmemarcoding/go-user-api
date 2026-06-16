# Epic FE-005 — Authentication Screens

## FE-020 — Register page
**Goal:** Allow new user signup using backend auth endpoint.

**Frontend route**
- `/register`

**Backend endpoint used**
- `POST /auth/register`

**Acceptance Criteria**
- Uses exact backend request shape
- Displays backend validation errors clearly
- Redirects user correctly after success


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.