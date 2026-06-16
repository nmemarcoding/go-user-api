# Epic FE-011 — App Navigation and UX Polish

## FE-052 — Mobile bottom navigation
**Goal:** Main app should be easy to use one-handed on mobile.

**Frontend routes**
- `/`
- `/plans`
- `/workout`
- `/progress`
- `/profile`

**Backend endpoints used**
- None directly

**Acceptance Criteria**
- Clear active states
- Works on small screens
- Does not overlap page content


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.