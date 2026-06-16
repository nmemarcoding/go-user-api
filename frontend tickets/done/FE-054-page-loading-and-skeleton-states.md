# Epic FE-011 — App Navigation and UX Polish

## FE-054 — Page loading and skeleton states
**Goal:** Avoid jarring blank screens.

**Backend endpoints used**
- All data-fetch endpoints

**Acceptance Criteria**
- Key pages show skeletons/loaders while fetching
- Loading feels consistent across app


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.