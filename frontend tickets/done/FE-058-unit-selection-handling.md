# Epic FE-012 — Form Validation and Input Quality

## FE-058 — Unit selection handling
**Goal:** Support body measurement units correctly.

**Backend endpoints used**
- `POST /profile`
- `PUT /profile`
- `POST /users/:userId/body-metrics`

**Acceptance Criteria**
- Height and weight units behave correctly across profile and progress forms
- Display formatting is consistent


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.