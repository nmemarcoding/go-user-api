# Epic FE-004 — Shared UI Component System

## FE-018 — Build layout/navigation components
**Goal:** Create reusable shell elements.

**Components**
- AppHeader
- BottomNav
- Mobile menu/drawer
- PageHeader
- SectionHeader

**Backend endpoints used**
- None

**Acceptance Criteria**
- App navigation is consistent
- Mobile bottom nav works cleanly
- Layout components are reused across pages


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.