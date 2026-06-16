# Epic FE-011 — App Navigation and UX Polish

## FE-055 — Empty states across features
**Goal:** Make no-data situations clear and helpful.

**Backend endpoints used**
- Any list/read endpoint that can return empty:
  - `GET /users/:userId/workout-plans`
  - `GET /users/:userId/workout-sessions/today`
  - `GET /users/:userId/body-metrics`
  - `GET /profile`

**Acceptance Criteria**
- Empty states explain what to do next
- No broken-looking screens


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.