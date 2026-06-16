# Epic FE-015 — Testing and Quality Assurance

## FE-069 — Form submission tests
**Goal:** Validate profile and weight log forms.

**Backend endpoints used**
- `POST /profile`
- `PUT /profile`
- `POST /users/:userId/body-metrics`

**Acceptance Criteria**
- Required field handling works
- Success and error states render correctly


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.