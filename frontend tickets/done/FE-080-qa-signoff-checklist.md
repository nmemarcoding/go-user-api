# Epic FE-017 — Documentation for Handoff

## FE-080 — QA signoff checklist
**Goal:** Provide final verification guide before release.

**Must include**
- auth flows
- profile create/get/update
- dashboard
- plans browse
- plan select/activate using real backend route
- today workout
- workout finish flow
- body metric add/view
- responsiveness
- unauthorized handling
- refresh token handling

**Acceptance Criteria**
- Checklist covers auth, profile, plans, workouts, progress, responsiveness, and error handling


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.