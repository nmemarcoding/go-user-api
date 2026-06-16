# Epic FE-017 — Documentation for Handoff

## FE-077 — Frontend setup README
**Goal:** Make local setup simple for any developer.

**Must document**
- `REACT_APP_API_BASE_URL`
- app start command
- build command
- where Axios config lives
- where route definitions live

**Backend endpoints used**
- None directly

**Acceptance Criteria**
- README explains install, env setup, scripts, and folder structure


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.