# Epic FE-008 — Plans Experience

## FE-034 — Plans listing page
**Goal:** Display available workout plans.

**Frontend route**
- `/plans`

**Backend endpoints used**
- `GET /workout-plans`
- `GET /plan-statuses`
- optionally filtered source: `GET /users/:userId/workout-plans`

**Acceptance Criteria**
- Plans are loaded from backend
- Page supports loading, empty, and error states
- Plans are readable on mobile


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.