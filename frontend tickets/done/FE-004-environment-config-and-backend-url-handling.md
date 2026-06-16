# Epic FE-001 — Project Foundation

## FE-004 — Environment config and backend URL handling
**Goal:** Centralize backend configuration.

**Tasks**
- Add `.env` usage for API base URL
- Create config helper for environment access
- Prevent hardcoded backend URLs inside pages/components

**Backend endpoints used**
- All future endpoints must use the centralized base URL

**Acceptance Criteria**
- All API calls use one environment-based base URL
- No page directly hardcodes API host


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.