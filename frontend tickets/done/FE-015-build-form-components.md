# Epic FE-004 — Shared UI Component System

## FE-015 — Build form components
**Goal:** Standardize all form inputs.

**Components**
- Input
- PasswordInput
- Select
- Textarea
- Checkbox
- Radio group if needed

**Backend endpoints used**
- Indirectly all form-submit endpoints

**Acceptance Criteria**
- All form controls support label, helper text, error state, disabled state
- Validation UI looks consistent across the app


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.