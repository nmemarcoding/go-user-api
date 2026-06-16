# Epic FE-008 — Plans Experience

## FE-036 — Training frequency selection flow
**Goal:** Let user choose number of training days.

**Frontend route**
- `/plans`

**Backend endpoints used**
- `GET /workout-plans/:planId`

**Acceptance Criteria**
- User can select plan frequency options supported by backend/product
- Selection is clear and simple


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.