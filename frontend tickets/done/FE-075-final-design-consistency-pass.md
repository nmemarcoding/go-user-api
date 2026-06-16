# Epic FE-016 — Performance and Production Hardening

## FE-075 — Final design consistency pass
**Goal:** Ensure the app looks like one product, not many separate screens.

**Backend endpoints used**
- None directly

**Acceptance Criteria**
- Shared components used everywhere
- Spacing, typography, colors, and states are consistent


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.