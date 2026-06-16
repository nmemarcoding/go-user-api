# Epic FE-006 — Profile Setup and Profile Management

## FE-027 — Update profile page/form
**Goal:** Replace full profile record using backend PUT behavior.

**Frontend route**
- `/profile`

**Backend endpoint used**
- `PUT /profile`

**Validation requirement**
- Same validation rules as create profile
- Full payload expected by backend

**Acceptance Criteria**
- Sends full payload expected by backend
- Form initializes with current values
- Handles success, validation, and failure states


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.