# Epic FE-002 — API Layer and Auth Infrastructure

## FE-005 — Create centralized Axios instance
**Goal:** One API client for the entire app.

**Tasks**
- Create `src/services/api.js`
- Set base URL
- Set common headers
- Export reusable Axios instance

**Backend endpoints used**
- All endpoints

**Acceptance Criteria**
- All future services import the same Axios instance
- Base URL comes from environment config


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.