# Epic FE-001 — Project Foundation

## FE-003 — Create app shell and route structure
**Goal:** Prepare a scalable routing and layout foundation.

**Tasks**
- Add route structure for public and protected pages
- Create auth layout
- Create app layout
- Add placeholder routes for all known pages
- Add not found page

**Frontend routes to create**
- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`
- `/profile/create`
- `/`
- `/plans`
- `/workout`
- `/progress`
- `/profile`
- `/404`

**Backend endpoints used**
- None

**Acceptance Criteria**
- Public and protected routes are separated
- Layouts can wrap pages consistently
- Unknown route shows 404 page


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.