# Epic FE-003 — Global State and Session Management

## FE-012 — Build protected route wrapper
**Goal:** Block unauthorized access.

**Tasks**
- Redirect unauthenticated users to login
- Support loading state while session is being restored
- Support future role checks if needed

**Frontend routes protected**
- `/`
- `/profile/create`
- `/plans`
- `/workout`
- `/progress`
- `/profile`

**Backend endpoints used**
- Depends on auth state from:
  - `GET /auth/me`
  - `POST /auth/refresh-token`

**Acceptance Criteria**
- Protected routes cannot be accessed while logged out
- Auth restore state is handled cleanly


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.