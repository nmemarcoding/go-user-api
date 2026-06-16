# Epic FE-007 — Dashboard / Home

## FE-032 — Current plan summary card
**Goal:** Show user’s active plan at a glance.

**Backend endpoints used**
- `GET /users/:userId/workout-plans`
- fallback list route: `GET /workout-plans`

**Acceptance Criteria**
- Displays active plan or empty state
- Clear CTA if user has no active plan


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.