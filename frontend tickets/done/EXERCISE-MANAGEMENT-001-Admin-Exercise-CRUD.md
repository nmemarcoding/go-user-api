# EXERCISE-MANAGEMENT-001: Admin Exercise CRUD Operations

**Ticket ID**: EXERCISE-MANAGEMENT-001  
**Status**: ✅ DONE  
**Priority**: 🔴 HIGH  
**Type**: Feature / Admin  
**Estimate**: 8-9 days  
**Depends On**: Nothing (backend ready)  

---

## 📋 Summary

Add comprehensive admin exercise management to the app. Admins should be able to create, read, update, and delete exercises from a new admin dashboard page. This includes managing exercise properties (name, description, muscle groups, equipment, difficulty) and associated media (images/videos).

**Current State**: 
- ✅ Frontend exercise management UI is implemented and verified
- ✅ Admin exercise list, create, edit, delete, search, filters, and pagination are in place
- ✅ Service layer now covers the exercise CRUD endpoints and reference data endpoints
- ⚠️ Real multipart file upload for exercise media still depends on backend support
- ⚠️ The media section currently uses URL-based records until backend upload storage is added

**Target State**:
- ✅ New `/admin/exercises` page for listing exercises
- ✅ Create exercise form with all fields
- ✅ Edit exercise form with validation
- ✅ Delete exercise with confirmation
- ✅ Exercise media management (upload/delete)
- ✅ Search and filtering by muscle group, equipment, difficulty
- ✅ Pagination support

---

## 🎯 Acceptance Criteria

### 1. Exercise List Page (`/admin/exercises`)
- [ ] Load and display all exercises in a table
- [ ] Show exercise name, muscle group, equipment type, difficulty level, active status
- [ ] Implement search by exercise name
- [ ] Implement filters for:
  - [ ] Muscle group (dropdown)
  - [ ] Equipment type (dropdown)
  - [ ] Difficulty level (dropdown)
  - [ ] Active/Inactive toggle
- [ ] Pagination with 20 items per page
- [ ] "Create Exercise" button at top
- [ ] "Edit" button for each exercise
- [ ] "Delete" button with confirmation modal for each exercise
- [ ] Show loading state while fetching
- [ ] Show error message if fetch fails with retry button
- [ ] Empty state message when no exercises found

### 2. Create Exercise Form
- [ ] Navigate to `/admin/exercises/create` when Create button clicked
- [ ] Form has fields for:
  - [ ] Name (required, text input, 1-255 chars)
  - [ ] Slug (required, text input, unique, alphanumeric+hyphens, 1-255 chars)
  - [ ] Primary Muscle Group (required, dropdown with all muscle groups)
  - [ ] Equipment Type (optional, dropdown with all equipment types)
  - [ ] Difficulty Level (optional, dropdown with all difficulty levels)
  - [ ] Description (optional, textarea, 0-2000 chars)
  - [ ] Instructions (optional, textarea, 0-2000 chars)
  - [ ] Is Active (required, boolean toggle)
- [ ] Form validation:
  - [ ] Name required validation
  - [ ] Slug required validation
  - [ ] Slug unique validation (call backend)
  - [ ] Muscle group required validation
  - [ ] Character limit validation
  - [ ] Slug format validation (alphanumeric, hyphens, underscores only)
- [ ] Display validation errors below each field
- [ ] Submit button ("Create Exercise")
- [ ] Cancel button returns to list
- [ ] Success message after creation
- [ ] Error message if creation fails
- [ ] Redirects to list page after successful creation

### 3. Edit Exercise Form (`/admin/exercises/:exerciseId/edit`)
- [ ] Load exercise data on mount
- [ ] Pre-fill all form fields with current values
- [ ] All same fields as create form
- [ ] Form validation same as create
- [ ] Submit button text says "Update Exercise"
- [ ] Success message after update
- [ ] Error message if update fails
- [ ] Redirects to list page after successful update
- [ ] Show loading state while fetching initial data

### 4. Delete Exercise
- [ ] Delete button on list page for each exercise
- [ ] Delete button on edit page
- [ ] Confirmation modal appears on click with:
  - [ ] Message: "Are you sure you want to delete [exercise name]?"
  - [ ] Warning: "This action cannot be undone."
  - [ ] Cancel button
  - [ ] Confirm button
- [ ] Deletes exercise on confirm
- [ ] Shows success message
- [ ] Removes from list immediately (optimistic update)
- [ ] Shows error message if deletion fails with retry option

### 5. Exercise Media Management
- [ ] Media section in create and edit forms
- [ ] Upload button to add images/videos
- [ ] File types: jpg, jpeg, png, gif, webp (images), mp4, webm (videos)
- [ ] File size limit: 50MB per file
- [ ] Display uploaded media with:
  - [ ] Thumbnail preview
  - [ ] File name
  - [ ] Delete button
- [ ] Drag and drop upload support
- [ ] Upload progress indicator
- [ ] Loading state while uploading
- [ ] Error message if upload fails
- [ ] Delete button removes media
- [ ] Confirmation before delete

### 6. Service Layer
- [ ] `createExercise(payload)` - POST /exercises
- [ ] `updateExercise(exerciseId, payload)` - PUT /exercises/{id}
- [ ] `patchExercise(exerciseId, payload)` - PATCH /exercises/{id}
- [ ] `deleteExercise(exerciseId)` - DELETE /exercises/{id}
- [ ] `addExerciseMedia(exerciseId, formData)` - POST /exercises/{id}/media
- [ ] `deleteExerciseMedia(exerciseId, mediaId)` - DELETE /exercises/{id}/media/{mediaId}
- [ ] `getMuscleGroups()` - GET /muscle-groups
- [ ] `getEquipmentTypes()` - GET /equipment-types
- [ ] `getDifficultyLevels()` - GET /exercise-difficulty-levels

**Location**: `src/services/exercises.js`

### 7. Zustand Store Actions
Add to `src/store/adminStore.js`:

```javascript
// Exercise state
exercises: [],
exercisesLoading: false,
exercisesError: null,
exercisesPagination: { currentPage: 1, totalPages: 1, totalRecords: 0, perPage: 20 },
exercisesFilters: { search: '', muscleGroup: '', equipmentType: '', difficulty: '' },

// Reference data
muscleGroups: [],
equipmentTypes: [],
difficultyLevels: [],
referenceDataLoading: false,

// Actions
fetchExercises: async (page, filters) => { ... }
createExercise: async (payload) => { ... }
updateExercise: async (id, payload) => { ... }
deleteExercise: async (id) => { ... }
setExercisesFilter: (key, value) => { ... }
clearExercisesFilters: () => { ... }
fetchMuscleGroups: async () => { ... }
fetchEquipmentTypes: async () => { ... }
fetchDifficultyLevels: async () => { ... }
addExerciseMedia: async (id, formData) => { ... }
deleteExerciseMedia: async (id, mediaId) => { ... }
```

### 8. Components
Create new components in `src/components/admin/`:

- [ ] **AdminExerciseList.jsx** - Table component for exercises
  - Renders exercise data in table format
  - Shows edit/delete buttons
  - No search/filter logic (handled by page)

- [ ] **AdminExerciseForm.jsx** - Reusable form for create/edit
  - Shows all form fields
  - Handles validation display
  - Calls parent callback on submit
  - Reusable for both create and edit

- [ ] **AdminMuscleGroupSelect.jsx** - Dropdown component
  - Loads muscle groups on mount
  - Shows as dropdown/select
  - Handles selection

- [ ] **AdminEquipmentTypeSelect.jsx** - Dropdown component
  - Loads equipment types on mount
  - Optional (not required)

- [ ] **AdminDifficultyLevelSelect.jsx** - Dropdown component
  - Loads difficulty levels on mount
  - Optional (not required)

- [ ] **AdminExerciseMediaManager.jsx** - Media upload/management
  - Upload button with file input
  - Drag and drop support
  - Shows uploaded media with delete buttons
  - Upload progress indicator

### 9. Pages
Create new pages in `src/pages/`:

- [ ] **AdminExercisesPage.jsx** - List page
  - Loads exercises with pagination
  - Shows search bar
  - Shows filters
  - Renders AdminExerciseList component
  - Has Create button
  - Handles delete with confirmation

- [ ] **AdminExerciseFormPage.jsx** - Create/Edit page
  - If `:exerciseId` param: load exercise (edit mode)
  - If no param: new exercise (create mode)
  - Renders AdminExerciseForm
  - Handles form submission
  - Shows success/error messages

### 10. Routes
Update `src/routes/AppRoutes.js`:
```javascript
<Route path="/admin/exercises" element={<AdminExercisesPage />} />
<Route path="/admin/exercises/create" element={<AdminExerciseFormPage />} />
<Route path="/admin/exercises/:exerciseId/edit" element={<AdminExerciseFormPage />} />
```

### 11. Navigation
Update `src/components/admin/AdminSidebar.jsx`:
- Add "Exercises" menu item linking to `/admin/exercises`
- Place after "Settings" menu item
- Use appropriate icon (💪 or 🏋️)

### 12. Testing

**Unit Tests**:
- [ ] AdminExerciseForm validates all fields
- [ ] AdminExerciseForm submits with correct payload
- [ ] AdminExerciseList renders exercises correctly
- [ ] AdminMuscleGroupSelect loads and displays muscle groups
- [ ] AdminExerciseMediaManager handles upload
- [ ] AdminExerciseMediaManager handles delete

**Integration Tests**:
- [ ] AdminExercisesPage loads exercises on mount
- [ ] Create button navigates to form
- [ ] Create form submits and shows success
- [ ] Create redirects to list
- [ ] Edit button loads exercise
- [ ] Edit form pre-fills with exercise data
- [ ] Edit form submits and shows success
- [ ] Edit redirects to list
- [ ] Delete button shows confirmation
- [ ] Delete removes exercise from list
- [ ] Search filters exercises
- [ ] Filters update exercise list
- [ ] Pagination works

**E2E Tests** (if using Cypress/Playwright):
- [ ] Admin can create complete exercise (name, slug, muscle group, etc.)
- [ ] Admin can edit exercise
- [ ] Admin can delete exercise
- [ ] Exercise appears in user's exercise library after creation
- [ ] Media upload works in form
- [ ] Media deletion works

---

## 📝 Implementation Details

### API Payload Examples

**Create Exercise Request**:
```json
{
  "name": "Barbell Bench Press",
  "slug": "barbell-bench-press",
  "description": "A compound upper body exercise...",
  "instructions": "1. Lie on the bench...",
  "primary_muscle_group_id": 1,
  "equipment_type_id": 2,
  "difficulty_level_id": 2,
  "is_active": true
}
```

**Update Exercise Request**: Same as create (PUT replaces all fields)

**Patch Exercise Request**:
```json
{
  "name": "Barbell Bench Press (Updated)",
  "is_active": true
}
```

**Add Exercise Media**:
- Form data with multipart/form-data
- File field: "file"
- Field: "type" (optional: "image" or "video")

---

## 🧪 Test Coverage

All new code should have:
- [ ] Unit tests for all components
- [ ] Unit tests for all store actions
- [ ] Integration tests for both pages
- [ ] E2E tests for critical workflows
- [ ] Accessibility tests (ARIA labels, keyboard nav)
- [ ] Minimum 80% code coverage

---

## 📋 Definition of Done

- [ ] All acceptance criteria met
- [ ] Service layer functions implemented and tested
- [ ] Store actions implemented and tested
- [ ] All components created and tested
- [ ] Both pages created and tested
- [ ] Routes added to AppRoutes.js
- [ ] Navigation updated in AdminSidebar
- [ ] Search and filtering working
- [ ] Pagination working
- [ ] Media upload/delete working
- [ ] Form validation working
- [ ] Error handling implemented
- [ ] Loading states implemented
- [ ] Success/error messages displaying
- [ ] No console errors or warnings
- [ ] Code passes linting
- [ ] All tests passing
- [ ] Code review completed
- [ ] Documentation updated if needed

---

## 🔗 Related Features

- Workout Plans (uses exercises)
- Exercise History (displays exercise stats)
- Personal Records (tracks exercise PRs)
- Admin Dashboard (overview of system)

---

## 📚 Resources

- [Zustand Store Pattern](https://github.com/pmndrs/zustand)
- [React Router Guide](https://reactrouter.com/)
- [React Hook Form](https://react-hook-form.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Testing Library](https://testing-library.com/)

---

## 📊 Effort Breakdown

| Phase | Task | Days |
|-------|------|------|
| 1 | Service layer + API functions | 1 |
| 2 | Dropdown components | 1 |
| 3 | Form component + validation | 1 |
| 4 | Media manager component | 1 |
| 5 | List page + store actions | 1.5 |
| 6 | Form page (create/edit) | 1.5 |
| 7 | Routes + navigation | 0.5 |
| 8 | Unit tests | 1.5 |
| 9 | Integration tests | 1.5 |
| 10 | E2E tests | 1 |
| 11 | QA & bug fixes | 1 |
| **TOTAL** | **Admin Exercise Management** | **8-9 days** |

---

## 🚀 Recommended Implementation Order

1. **Day 1**: Service layer + dropdown components
2. **Day 2**: Form component + validation
3. **Day 3**: List page + store actions
4. **Day 4**: Form page (create/edit)
5. **Day 5**: Media manager + routes/navigation
6. **Day 6-7**: Unit + integration tests
7. **Day 8-9**: E2E tests + QA

---

## 📌 Notes

- Backend is 100% ready - no server changes needed
- Can reuse admin components pattern from other admin pages
- Consider using react-hook-form for complex form handling
- File upload requires multipart/form-data encoding
- Consider caching muscle groups/equipment types/difficulty levels
- Validation should match backend validation exactly
- Error messages should be user-friendly

---

**Created**: April 27, 2026  
**Last Updated**: April 27, 2026  
**Status**: 🔴 NOT STARTED - HIGH PRIORITY
