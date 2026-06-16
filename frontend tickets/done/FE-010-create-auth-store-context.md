# Epic FE-003 — Global State and Session Management

## FE-010 — Create auth store/context
**Goal:** Centralize auth and session state.

**Tasks**
- Store auth status
- Store current user auth data if returned by backend
- Store access token state
- Add login/logout/session restore helpers

**Backend endpoints used**
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`
- `POST /auth/refresh-token`

**Acceptance Criteria**
- App can determine whether user is authenticated
- Protected routes react to auth state changes


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.