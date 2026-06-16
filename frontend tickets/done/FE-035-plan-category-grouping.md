# Epic FE-008 — Plans Experience

## FE-035 — Plan category grouping
**Goal:** Group plans by category.

**Frontend route**
- `/plans`

**Backend endpoints used**
- `GET /workout-plans`

**Acceptance Criteria**
- Plans are grouped cleanly by category
- UI is easy to scan


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.