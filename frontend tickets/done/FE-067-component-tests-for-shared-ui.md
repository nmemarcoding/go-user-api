# Epic FE-015 — Testing and Quality Assurance

## FE-067 — Component tests for shared UI
**Goal:** Protect reusable components from regressions.

**Backend endpoints used**
- None

**Acceptance Criteria**
- Core components like Button/Input/Card have basic test coverage


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.