# Epic FE-004 — Shared UI Component System

## FE-013 — Build Button component
**Goal:** One reusable button component used everywhere.

**Required Support**
- primary
- secondary
- ghost
- danger
- loading
- disabled
- full width
- icon-only option

**Backend endpoints used**
- None

**Acceptance Criteria**
- All buttons use shared component
- Styling changes in one file update all buttons


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.