# Epic FE-006 — Profile Setup and Profile Management

## FE-026 — Get profile and profile display state
**Goal:** Fetch and display current user profile.

**Frontend route**
- `/profile`

**Backend endpoint used**
- `GET /profile`

**Acceptance Criteria**
- Data loads from backend profile endpoint
- Page handles loading, empty, and error states


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.