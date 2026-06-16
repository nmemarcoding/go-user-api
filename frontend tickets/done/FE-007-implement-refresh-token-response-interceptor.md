# Epic FE-002 — API Layer and Auth Infrastructure

## FE-007 — Implement refresh token response interceptor
**Goal:** Match backend token refresh flow exactly.

**Tasks**
- Detect expired token response
- Call refresh endpoint using backend contract
- Save new token(s)
- Retry original request when refresh succeeds
- Force logout when refresh fails

**Backend endpoints used**
- `POST /auth/refresh-token`
- `POST /auth/logout`

**Acceptance Criteria**
- Expired access token is refreshed automatically where backend allows
- Failed refresh clears session and redirects correctly
- Infinite retry loops are prevented


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.