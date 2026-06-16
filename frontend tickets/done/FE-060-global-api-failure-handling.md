# Epic FE-013 — Error Boundaries and Reliability

## FE-060 — Global API failure handling
**Goal:** Keep app stable during backend/API problems.

**Backend endpoints used**
- All endpoints

**Acceptance Criteria**
- Graceful fallback UI for failed requests
- Retry guidance when appropriate
- No uncaught crashes from common request failures


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.