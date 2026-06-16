# Epic FE-008 — Plans Experience

## FE-039 — Activate plan flow
**Goal:** Let user activate chosen plan with selected days.

**Frontend route**
- `/plans/:planId`

**Backend endpoints used**
- Because the uploaded endpoint list clearly defines plan browsing but not a final user enrollment activation route, frontend must use the real backend route for enrollment/activation.
- Most likely backend area:
  - user plan enrollment / schedule route from actual backend implementation
- Also relevant read routes:
  - `GET /users/:userId/workout-plans`
  - `GET /workout-plans/:planId`

**Acceptance Criteria**
- Sends exact backend payload
- Handles success and errors
- Updates app state after activation

**Important**
- Developer must inspect the finished backend code for the exact activation endpoint name if it differs from the schema-derived route list.


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.