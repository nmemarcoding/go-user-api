# Epic FE-002 — API Layer and Auth Infrastructure

## FE-009 — Standardize API error mapping
**Goal:** Convert backend errors into usable UI messages.

**Tasks**
- Handle 400/401/403/404/409/500 patterns
- Create shared helper to extract message safely
- Define default fallback messages

**Backend endpoints used**
- All endpoints

**Acceptance Criteria**
- User sees clean messages instead of raw technical errors
- Same backend error shape is handled consistently everywhere


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.