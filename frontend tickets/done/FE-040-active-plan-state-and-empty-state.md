# Epic FE-008 — Plans Experience

## FE-040 — Active plan state and empty state
**Goal:** Make current plan status obvious.

**Backend endpoints used**
- `GET /users/:userId/workout-plans`

**Acceptance Criteria**
- User with active plan sees plan summary
- User without plan sees clear CTA to select one


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.