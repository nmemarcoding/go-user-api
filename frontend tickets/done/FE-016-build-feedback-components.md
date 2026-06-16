# Epic FE-004 — Shared UI Component System

## FE-016 — Build feedback components
**Goal:** Standardize user feedback.

**Components**
- Loader
- Inline error
- Empty state
- Toast/alert
- Success state
- Skeleton placeholders

**Backend endpoints used**
- None directly

**Acceptance Criteria**
- Pages use shared feedback components instead of custom one-off states


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.