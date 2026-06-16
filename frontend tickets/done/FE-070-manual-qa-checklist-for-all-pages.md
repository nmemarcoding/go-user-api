# Epic FE-015 — Testing and Quality Assurance

## FE-070 — Manual QA checklist for all pages
**Goal:** Ensure production-readiness before release.

**Frontend routes to test**
- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`
- `/profile/create`
- `/`
- `/plans`
- `/plans/:planId`
- `/workout`
- `/progress`
- `/profile`

**Backend endpoints to verify during QA**
- All endpoints used by those pages

**Acceptance Criteria**
- Checklist exists and covers happy path + failure path + mobile responsiveness for each page


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.