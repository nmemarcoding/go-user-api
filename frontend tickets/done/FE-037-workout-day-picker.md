# Epic FE-008 — Plans Experience

## FE-037 — Workout day picker
**Goal:** Allow user to choose preferred workout days.

**Frontend route**
- `/plans`

**Backend endpoints used**
- Primary plan data:
  - `GET /workout-plans/:planId`
- If selected days are stored through enrollment/scheduling flow, frontend must use the real backend activation endpoint implemented by backend.
- If backend uses a session/enrollment-based route not listed here, frontend developer must wire the actual route from backend code.

**Acceptance Criteria**
- User can choose valid number of days
- Prevent invalid selections
- UI works well on mobile


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.