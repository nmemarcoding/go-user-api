# Epic FE-011 — App Navigation and UX Polish

## FE-056 — Success and error toast system
**Goal:** Provide consistent global notifications.

**Backend endpoints used**
- All create/update/delete/action endpoints

**Acceptance Criteria**
- Shared toast system works across create/update/delete flows
- Messages are readable and non-intrusive


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.