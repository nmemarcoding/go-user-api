# Epic FE-006 — Profile Setup and Profile Management

## FE-024 — First-login profile gate
**Goal:** If logged-in user has no profile, route them to create profile.

**Frontend route**
- `/profile/create`

**Backend endpoints used**
- `GET /profile`

**Acceptance Criteria**
- User without profile cannot continue into main app until profile is created
- User with profile skips this page


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.