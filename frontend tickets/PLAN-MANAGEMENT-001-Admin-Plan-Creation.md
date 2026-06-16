# PLAN-MANAGEMENT-001: Admin Plan Creation & Management

**Ticket ID**: PLAN-MANAGEMENT-001  
**Status**: 🔴 NOT STARTED  
**Priority**: 🔴 HIGH  
**Type**: Feature / Admin / Complex  
**Estimate**: 17-21 days (Full) OR 10-14 days (MVP)  
**Depends On**: Nothing (backend ready)  
**Complexity**: HIGH - Multi-step nested workflow

---

## 📋 Summary

Add comprehensive admin plan creation to the app. Admins should be able to create, read, update, and delete complete workout plans from a new admin interface. Plans consist of multiple days, each with multiple exercises, each with configurable sets and reps.

**Current State**:
- ✅ Backend fully ready with all endpoints
- ✅ API contracts defined
- ❌ Frontend has no admin plan creation UI
- ⚠️ Services only have GET endpoints

**Target State**:
- ✅ New `/admin/plans` page for listing plans
- ✅ Plan builder workflow for creating/editing plans
- ✅ Add multiple days per plan
- ✅ Add exercises to each day
- ✅ Configure sets and reps for each exercise
- ✅ Full CRUD operations at all levels
- ✅ Search, filter, and pagination

---

## 🎯 Acceptance Criteria

### 1. Plans List Page (`/admin/plans`) ✅

- [ ] Load and display all plans in a table
- [ ] Show plan name, category, days per week, difficulty level, active status
- [ ] Implement search by plan name
- [ ] Implement filters for:
  - [ ] Category (dropdown)
  - [ ] Difficulty level (dropdown)
  - [ ] Active/Inactive toggle
- [ ] Pagination with 20 items per page
- [ ] "Create Plan" button at top
- [ ] "Edit" button for each plan
- [ ] "Builder" button to manage plan structure (days/exercises/sets)
- [ ] "Delete" button with confirmation modal for each plan
- [ ] Show loading state while fetching
- [ ] Show error message if fetch fails with retry button
- [ ] Empty state message when no plans found

---

### 2. Plan Basic Info Form (`/admin/plans/create` and `/admin/plans/:id/edit`) ✅

Form fields:
- [ ] Name (required, text input, 1-255 chars)
- [ ] Slug (required, text input, unique, alphanumeric+hyphens, 1-255 chars)
- [ ] Category (required, dropdown with all plan categories)
- [ ] Days Per Week (required, number input, 1-7)
- [ ] Difficulty Level (optional, dropdown with all difficulty levels)
- [ ] Description (optional, textarea, 0-2000 chars)
- [ ] Is Active (required, boolean toggle)

Form validation:
- [ ] Name required validation
- [ ] Slug required validation
- [ ] Slug unique validation (call backend)
- [ ] Category required validation
- [ ] Days per week required validation (1-7)
- [ ] Character limit validation
- [ ] Slug format validation (alphanumeric, hyphens, underscores only)

Form behavior:
- [ ] Display validation errors below each field
- [ ] Submit button ("Create Plan" for new, "Update Plan" for edit)
- [ ] Cancel button returns to list
- [ ] Success message after creation/update
- [ ] Error message if operation fails
- [ ] Redirects to list page after successful creation
- [ ] Edit mode pre-fills all fields with current values
- [ ] Show loading state while fetching data for edit mode

---

### 3. Plan Builder Page (`/admin/plans/:id/builder`) ✅

**Main Builder Interface**:
- [ ] Left sidebar with plan overview
  - [ ] Plan name
  - [ ] Plan days list (Monday, Tuesday, etc.)
  - [ ] Add Day button
  - [ ] Day indicators showing number of exercises

- [ ] Main content area for editing
  - [ ] Selected day name and edit controls
  - [ ] List of exercises in selected day
  - [ ] "Add Exercise" button
  - [ ] Exercise cards showing:
    - [ ] Exercise name
    - [ ] Number of sets
    - [ ] Edit button
    - [ ] Delete button
    - [ ] Drag handle for reordering (optional - MVP can skip)

- [ ] Top bar with:
  - [ ] Plan name
  - [ ] Save button
  - [ ] Preview button
  - [ ] Back to list button

---

### 4. Manage Plan Days ✅

**Add Day**:
- [ ] Modal to add new day
- [ ] Day name input (optional, e.g., "Chest & Triceps")
- [ ] Day number/position input
- [ ] Submit button adds day to plan
- [ ] Success message
- [ ] Day appears in sidebar

**Edit Day**:
- [ ] Click day name to edit
- [ ] Modal to edit day details
- [ ] Update day name
- [ ] Update day number/position
- [ ] Submit updates day

**Delete Day**:
- [ ] Delete button on day
- [ ] Confirmation modal
- [ ] Removes day and all its exercises
- [ ] Updates sidebar

---

### 5. Add Exercises to Day ✅

**Exercise Selection**:
- [ ] "Add Exercise" button in day
- [ ] Modal/drawer with exercise search and list
- [ ] Search exercises by name
- [ ] Filter by muscle group
- [ ] Filter by equipment type
- [ ] Display exercise thumbnails
- [ ] Click exercise to add to day
- [ ] Exercise added to day's exercise list
- [ ] Confirmation message

**Exercise in Day Card**:
- [ ] Shows exercise name
- [ ] Shows number of sets
- [ ] Shows muscle group
- [ ] Edit button → Configure sets
- [ ] Delete button → Remove exercise

---

### 6. Configure Sets & Reps ✅

**Set Configuration Modal**:
- [ ] Title shows exercise name
- [ ] List all sets for exercise
- [ ] For each set:
  - [ ] Set number (1, 2, 3, etc.)
  - [ ] Target reps input
  - [ ] Target weight input (numeric)
  - [ ] Target duration input (in seconds, optional)
  - [ ] Rest seconds input (between sets)
  - [ ] Notes/instructions (optional text)
  - [ ] Edit button (opens editor)
  - [ ] Delete button (removes set)
  - [ ] Move up/down buttons (reorder sets)

**Add Set**:
- [ ] "Add Set" button in set configuration
- [ ] Opens set editor modal
- [ ] Fields for new set
- [ ] Submit adds set
- [ ] Sets automatically numbered

**Edit Set**:
- [ ] Click edit on existing set
- [ ] Opens set editor modal
- [ ] Pre-filled with current values
- [ ] Update fields
- [ ] Submit updates set

**Delete Set**:
- [ ] Delete button on set
- [ ] Confirmation
- [ ] Removes set
- [ ] Remaining sets renumbered

---

### 7. Plan Preview ✅

**Preview Page** (`/admin/plans/:id/preview`):
- [ ] Shows complete plan structure
- [ ] Days displayed (Monday, Tuesday, etc.)
- [ ] For each day:
  - [ ] Day name
  - [ ] List of exercises
  - [ ] For each exercise:
    - [ ] Exercise name
    - [ ] List of sets with:
      - [ ] Set number
      - [ ] Reps
      - [ ] Weight
      - [ ] Duration
      - [ ] Rest
      - [ ] Notes
- [ ] Back to builder button
- [ ] Edit button (returns to builder)
- [ ] Plan appears how users will see it

---

### 8. Service Layer ✅

Add to `src/services/plans.js`:

**Plan CRUD**:
```javascript
export const createWorkoutPlan = async (payload) => { ... }
export const updateWorkoutPlan = async (planId, payload) => { ... }
export const patchWorkoutPlan = async (planId, payload) => { ... }
export const deleteWorkoutPlan = async (planId) => { ... }
export const getPlanCategories = async () => { ... } // Already exists
```

**Plan Days CRUD**:
```javascript
export const createWorkoutPlanDay = async (planId, payload) => { ... }
export const updateWorkoutPlanDay = async (planId, dayId, payload) => { ... }
export const patchWorkoutPlanDay = async (planId, dayId, payload) => { ... }
export const deleteWorkoutPlanDay = async (planId, dayId) => { ... }
export const getWorkoutPlanDays = async (planId) => { ... } // Already exists
export const getWorkoutPlanDay = async (planId, dayId) => { ... } // Already exists
```

**Plan Day Exercises CRUD**:
```javascript
export const createWorkoutPlanDayExercise = async (planId, dayId, payload) => { ... }
export const updateWorkoutPlanDayExercise = async (planId, dayId, exId, payload) => { ... }
export const patchWorkoutPlanDayExercise = async (planId, dayId, exId, payload) => { ... }
export const deleteWorkoutPlanDayExercise = async (planId, dayId, exId) => { ... }
export const getWorkoutPlanDayExercises = async (planId, dayId) => { ... } // Already exists
export const reorderWorkoutPlanDayExercises = async (planId, dayId, payload) => { ... }
```

**Plan Day Exercise Sets CRUD**:
```javascript
export const createWorkoutPlanDayExerciseSet = async (planId, dayId, exId, payload) => { ... }
export const updateWorkoutPlanDayExerciseSet = async (planId, dayId, exId, setId, payload) => { ... }
export const patchWorkoutPlanDayExerciseSet = async (planId, dayId, exId, setId, payload) => { ... }
export const deleteWorkoutPlanDayExerciseSet = async (planId, dayId, exId, setId) => { ... }
export const getWorkoutPlanDayExerciseSets = async (planId, dayId, exId) => { ... }
```

**Reference Data**:
```javascript
export const getExerciseDifficultyLevels = async () => { ... } // May already exist
```

---

### 9. Zustand Store ✅

Add to `src/store/adminStore.js`:

```javascript
// Plan state
currentPlan: null,
allPlans: [],
plansLoading: false,
plansError: null,
plansPagination: { currentPage: 1, totalPages: 1, totalRecords: 0, perPage: 20 },
plansFilters: { search: '', category: '', difficulty: '' },

// Builder state
planBuilderDays: [],
selectedDayId: null,
planCategoryLoading: false,
planCategories: [],

// Actions
fetchWorkoutPlans: async (page, filters) => { ... }
fetchWorkoutPlan: async (planId) => { ... }
createWorkoutPlan: async (payload) => { ... }
updateWorkoutPlan: async (planId, payload) => { ... }
patchWorkoutPlan: async (planId, payload) => { ... }
deleteWorkoutPlan: async (planId) => { ... }
setPlansFilter: (key, value) => { ... }
clearPlansFilters: () => { ... }

// Day actions
addPlanDay: async (planId, payload) => { ... }
updatePlanDay: async (planId, dayId, payload) => { ... }
deletePlanDay: async (planId, dayId) => { ... }
selectDay: (dayId) => { ... }
fetchPlanDays: async (planId) => { ... }

// Exercise actions
addExerciseToDay: async (planId, dayId, payload) => { ... }
updateExerciseInDay: async (planId, dayId, exId, payload) => { ... }
deleteExerciseFromDay: async (planId, dayId, exId) => { ... }
fetchDayExercises: async (planId, dayId) => { ... }

// Set actions
addSetToExercise: async (planId, dayId, exId, payload) => { ... }
updateSet: async (planId, dayId, exId, setId, payload) => { ... }
deleteSet: async (planId, dayId, exId, setId) => { ... }
fetchExerciseSets: async (planId, dayId, exId) => { ... }

// Reference data
fetchPlanCategories: async () => { ... }
```

---

### 10. Components ✅

Create new components in `src/components/admin/`:

**Pages**:
- [ ] **AdminPlansPage.jsx** - List all plans
- [ ] **AdminPlanFormPage.jsx** - Create/edit plan basic info
- [ ] **AdminPlanBuilderPage.jsx** - Plan builder interface
- [ ] **AdminPlanPreviewPage.jsx** - Preview complete plan

**Components**:
- [ ] **AdminPlanForm.jsx** - Reusable form for create/edit plan
- [ ] **AdminPlanList.jsx** - Table of plans with actions
- [ ] **AdminPlanBuilder.jsx** - Main builder interface
- [ ] **AdminPlanDaysList.jsx** - Sidebar with days list
- [ ] **AdminPlanDayManager.jsx** - Add/edit/delete days modal
- [ ] **AdminPlanDayEditor.jsx** - Edit specific day
- [ ] **AdminExercisePickerModal.jsx** - Select exercises for day
- [ ] **AdminDayExercisesList.jsx** - List exercises in day
- [ ] **AdminExerciseSetConfigurator.jsx** - Configure sets for exercise
- [ ] **AdminSetEditor.jsx** - Edit individual set
- [ ] **AdminPlanCategorySelect.jsx** - Dropdown for categories
- [ ] **AdminDifficultyLevelSelect.jsx** - Dropdown for difficulty

---

### 11. Routes ✅

Update `src/routes/AppRoutes.js`:
```javascript
<Route path="/admin/plans" element={<AdminPlansPage />} />
<Route path="/admin/plans/create" element={<AdminPlanFormPage />} />
<Route path="/admin/plans/:planId/edit" element={<AdminPlanFormPage />} />
<Route path="/admin/plans/:planId/builder" element={<AdminPlanBuilderPage />} />
<Route path="/admin/plans/:planId/preview" element={<AdminPlanPreviewPage />} />
```

---

### 12. Navigation ✅

Update `src/components/admin/AdminSidebar.jsx`:
- Add "Plans" menu item linking to `/admin/plans`
- Place after "Exercises" menu item
- Use appropriate icon (📋 or 🎯)

---

### 13. Testing ✅

**Unit Tests (50+ test cases)**:
- [ ] AdminPlanForm validates all fields
- [ ] AdminPlanList renders plans correctly
- [ ] AdminPlanBuilder displays days and exercises
- [ ] AdminDayManager adds/edits/deletes days
- [ ] AdminExercisePickerModal filters exercises
- [ ] AdminExerciseSetConfigurator manages sets
- [ ] Store actions update state correctly
- [ ] All components handle loading/error states

**Integration Tests (30+ test cases)**:
- [ ] Create plan workflow
- [ ] Edit plan workflow
- [ ] Add days to plan
- [ ] Add exercises to day
- [ ] Configure sets for exercise
- [ ] Delete operations at all levels
- [ ] Pagination and filtering
- [ ] State persistence across pages
- [ ] Navigation between builder and preview

**E2E Tests (10+ critical workflows)**:
- [ ] Admin creates complete plan from scratch
  - Create plan basic info
  - Add 3 days
  - Add exercises to each day (3-5 per day)
  - Configure 3-4 sets per exercise with reps/weight
  - Preview plan
  - Save and return to list
- [ ] Plan appears in list
- [ ] Admin can edit plan
- [ ] Admin can delete plan
- [ ] Exercise filters work
- [ ] Pagination works
- [ ] Search works

---

## 📝 API Payload Examples

### Create Plan Request
```json
{
  "name": "12-Week Strength Program",
  "slug": "12-week-strength",
  "category_id": 1,
  "days_per_week": 4,
  "description": "A comprehensive 12-week strength training program",
  "difficulty_level_id": 2,
  "is_active": true
}
```

### Create Plan Day Request
```json
{
  "day_number": 1,
  "name": "Chest & Triceps"
}
```

### Add Exercise to Plan Day Request
```json
{
  "exercise_id": 5,
  "order": 1
}
```

### Create Exercise Set Request
```json
{
  "set_number": 1,
  "target_reps": 8,
  "target_weight": 225.5,
  "target_duration_seconds": null,
  "rest_seconds": 120,
  "notes": "Heavy compound movement"
}
```

---

## 🏗️ Implementation Phases (Recommended)

### Phase 1: Foundation (Days 1-2)
- [ ] Add all service functions (20+ API calls)
- [ ] Test service layer
- [ ] Set up store structure

### Phase 2: Basic Components (Days 3-4)
- [ ] AdminPlanForm
- [ ] AdminPlanList
- [ ] AdminPlanCategorySelect
- [ ] AdminDifficultyLevelSelect

### Phase 3: Day Management (Days 5-6)
- [ ] AdminPlanDaysList
- [ ] AdminPlanDayManager
- [ ] Day add/edit/delete functionality
- [ ] Store day actions

### Phase 4: Exercise Management (Days 7-9)
- [ ] AdminExercisePickerModal
- [ ] AdminDayExercisesList
- [ ] Add exercises to day
- [ ] Delete exercises from day
- [ ] Store exercise actions

### Phase 5: Set Configuration (Days 10-12)
- [ ] AdminExerciseSetConfigurator
- [ ] AdminSetEditor
- [ ] Add sets to exercise
- [ ] Edit/delete sets
- [ ] Store set actions

### Phase 6: Pages & Integration (Days 13-14)
- [ ] AdminPlansPage
- [ ] AdminPlanFormPage
- [ ] AdminPlanBuilderPage
- [ ] AdminPlanPreviewPage
- [ ] Route setup
- [ ] Navigation integration

### Phase 7: Testing (Days 15-17)
- [ ] Unit tests
- [ ] Integration tests
- [ ] E2E tests

### Phase 8: QA & Polish (Days 18-19)
- [ ] Bug fixes
- [ ] Performance optimization
- [ ] UX improvements

### Phase 9: Final Review (Days 20-21)
- [ ] Code review
- [ ] Documentation
- [ ] Deployment prep

---

## 🧪 Test Coverage Targets

- Minimum **80%** statement coverage
- All components have unit tests
- All pages have integration tests
- Critical workflows have E2E tests
- No console errors or warnings
- All accessibility tests pass

---

## 📋 Definition of Done

- [ ] All acceptance criteria met
- [ ] Service layer complete (20+ functions)
- [ ] Store complete (all state + actions)
- [ ] All components created and tested
- [ ] All pages created and tested
- [ ] Routes added to AppRoutes.js
- [ ] Navigation updated in AdminSidebar
- [ ] Search and filtering working
- [ ] Pagination working
- [ ] Plan creation workflow complete
- [ ] Plan editing workflow complete
- [ ] Day management working
- [ ] Exercise addition working
- [ ] Set configuration working
- [ ] Preview page showing correct data
- [ ] Form validation working
- [ ] Error handling implemented
- [ ] Loading states implemented
- [ ] Success/error messages displaying
- [ ] No console errors or warnings
- [ ] Code passes linting
- [ ] All tests passing (unit + integration + E2E)
- [ ] Code review completed
- [ ] Documentation updated if needed
- [ ] Performance acceptable
- [ ] Accessibility verified

---

## 📊 Effort Breakdown

| Phase | Task | Days |
|-------|------|------|
| 1 | Service layer | 2 |
| 2 | Basic components | 2 |
| 3 | Day management | 2 |
| 4 | Exercise management | 3 |
| 5 | Set configuration | 3 |
| 6 | Pages & integration | 2 |
| 7 | Testing | 3 |
| 8 | QA & polish | 2 |
| 9 | Final review | 1 |
| **TOTAL** | **Admin Plan Creation** | **21 days** |

### MVP Version (Simplified - 10-14 days)
- Skip: Reordering exercises/sets (use order numbers instead)
- Skip: Advanced filtering
- Skip: Plan templates
- Skip: Drag & drop
- Basic UI without polish
- Minimal animations
- Essential tests only

---

## 🔗 Related Features

- Exercise Management (EXERCISE-MANAGEMENT-001)
- User Plan Enrollment (already exists)
- Plan Categories (reference data)
- Exercise Library (exercises)
- Difficulty Levels (reference data)

---

## 📚 Resources

- [Zustand Store Pattern](https://github.com/pmndrs/zustand)
- [React Router Guide](https://reactrouter.com/)
- [React Hook Form](https://react-hook-form.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Testing Library](https://testing-library.com/)

---

## 📌 Important Notes

1. **Backend is 100% ready** - All endpoints exist, no backend changes needed
2. **Complex workflow** - This is multi-step with nested data, not a simple form
3. **MVP recommended** - Start with core features, enhance later
4. **Reuse patterns** - Follow same patterns as Exercise Management
5. **Component naming** - Keep prefixed with "Admin" for clarity
6. **State management** - Use Zustand like other admin features
7. **Validation** - Match backend validation exactly
8. **Testing critical** - Many moving parts, comprehensive tests essential
9. **Performance** - Deep nesting can cause issues, use React.memo wisely
10. **Error handling** - Show clear error messages at each step

---

## 🚀 Getting Started

### Day 1 Tasks:
1. Read this ticket completely
2. Review ADMIN_PLAN_CREATION_READINESS.md
3. Explore backend handlers to understand data structure
4. Start Phase 1: Service layer
5. Write first 5 service functions

### Daily Standup Topics:
- Which phase are we in?
- What's blocked?
- How's test coverage?
- Any API surprises?
- On track for timeline?

---

## ✨ Success Looks Like

- Admins can create plans with multiple days
- Each day can have multiple exercises
- Each exercise can have multiple sets with full configuration
- Plan preview shows complete structure
- Users can enroll in created plans
- No bugs in workflows
- Tests all passing
- Performance acceptable
- Code clean and documented

---

**Created**: April 27, 2026  
**Last Updated**: April 27, 2026  
**Status**: 🔴 NOT STARTED - HIGH PRIORITY COMPLEX FEATURE
