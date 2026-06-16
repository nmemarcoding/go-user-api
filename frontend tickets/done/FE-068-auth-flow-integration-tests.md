# Epic FE-015 — Testing and Quality Assurance

## FE-068 — Auth flow integration tests
**Goal:** Validate critical user access flows.

**Backend endpoints used**
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`
- `POST /auth/refresh-token`

**Acceptance Criteria**
- Critical session flows are covered


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.