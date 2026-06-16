# Epic FE-008 — Plans Experience

## FE-038 — Plan detail view
**Goal:** Show plan information before activation.

**Frontend route**
- `/plans/:planId`

**Backend endpoints used**
- `GET /workout-plans/:planId`
- `GET /workout-plans/:planId/weeks`
- `GET /workout-plan-weeks/:planWeekId`
- `GET /workout-plan-weeks/:planWeekId/days`
- `GET /workout-plan-days/:planDayId/exercises`

**Acceptance Criteria**
- Displays enough information to choose confidently
- Does not overcrowd the page


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.