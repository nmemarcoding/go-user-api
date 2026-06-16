# Epic FE-012 — Form Validation and Input Quality

## FE-057 — Shared validation strategy
**Goal:** Align frontend validation with backend rules.

**Backend endpoints used**
- `POST /auth/register`
- `POST /auth/login`
- `POST /profile`
- `PUT /profile`
- `POST /users/:userId/body-metrics`
- any plan activation endpoint used by backend

**Acceptance Criteria**
- Required fields enforced in UI
- Positive numeric constraints handled
- Invalid submission prevented when possible
- Backend validation errors still shown if returned


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.