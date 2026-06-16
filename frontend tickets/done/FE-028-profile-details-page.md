# Epic FE-006 — Profile Setup and Profile Management

## FE-028 — Profile details page
**Goal:** Provide a simple readable profile screen.

**Frontend route**
- `/profile`

**Backend endpoints used**
- `GET /profile`
- `PUT /profile`
- `POST /auth/logout`

**Acceptance Criteria**
- Minimal layout
- Mobile-friendly
- Uses shared card and form components


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.