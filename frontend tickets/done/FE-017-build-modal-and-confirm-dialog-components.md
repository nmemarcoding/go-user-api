# Epic FE-004 — Shared UI Component System

## FE-017 — Build modal and confirm dialog components
**Goal:** Reuse dialogs across profile edits, destructive actions, and confirmations.

**Backend endpoints used**
- Used by actions like logout and delete metric if enabled

**Acceptance Criteria**
- Modals are accessible and reusable
- Confirm dialog can support delete/logout/unsaved-change flows


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.