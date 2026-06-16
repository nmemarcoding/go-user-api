# Epic FE-015 — Testing and Quality Assurance

## FE-066 — Unit tests for utility helpers
**Goal:** Cover core formatters and helpers.

**Backend endpoints used**
- None

**Acceptance Criteria**
- Test coverage for key utility logic
- Stable behavior for edge cases


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.