# Epic FE-006 — Profile Setup and Profile Management

## FE-025 — Create profile page
**Goal:** Build the first-time profile creation form.

**Frontend route**
- `/profile/create`

**Backend endpoint used**
- `POST /profile`

**Request body must use these exact fields**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "height_value": 180,
  "height_unit": "cm",
  "current_weight_value": 82.5,
  "current_weight_unit": "kg",
  "goal_weight_value": 78,
  "goal_weight_unit": "kg",
  "date_of_birth": null,
  "sex": null
}
```

**Validation rules already defined**
- `first_name` required
- `last_name` required
- `height_value` required and positive
- `height_unit` required
- `current_weight_value` optional but if sent must be positive
- `goal_weight_value` optional but if sent must be positive
- one profile per user only

**Acceptance Criteria**
- Sends exact backend field names
- Matches backend validation rules
- Supports units correctly
- Handles 409 if profile already exists


## Browser Testing Rule
- **Before testing:** Make sure the backend server is running. If the backend is not running, start it first with `go run main.go` from the `backend/` directory.
- If this ticket includes frontend-related changes, open the app in a browser and test the changes in the browser before marking the ticket as done.
- Use "Computer Use" to automate and verify browser testing when possible.