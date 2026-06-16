# Frontend Ticket Backlog — Workout App
**Stack:** React JS, Tailwind CSS, Axios, JavaScript only  
**Frontend Goal:** Mobile-first, production-ready, minimal modern UI that matches the completed backend exactly.  
**Important:** The backend already exists. Frontend must follow backend request/response contracts, token flow, validation rules, and protected route behavior exactly.

---

## Source of Endpoint Mapping

This backlog includes frontend tickets plus the backend endpoints the developer should use for each area.

**Endpoint sources used for this backlog**
- The backend endpoint list found in the uploaded workout app files
- The profile tickets already defined earlier:
  - `GET /profile`
  - `POST /profile`
  - `PUT /profile`

**Important note**
Some routes below come from the endpoint list already drafted from the schema.  
If the backend implementation renamed any route during coding, the frontend developer must follow the real backend implementation as source of truth.  
This file is meant to remove guesswork, not to override the backend code.

---

## Global Delivery Rules

- Use **React JS only**, no TypeScript.
- Use **Tailwind CSS only**, no plain CSS files for page styling.
- Use **one centralized Axios instance** for all backend communication.
- Use **reusable shared UI components** so changes in one component update the whole app.
- Build **mobile first**, then polish desktop.
- Keep UI **minimal, readable, and not crowded**.
- Do not duplicate logic across pages.
- Use environment variables for backend base URL.
- All protected routes must respect backend auth and token refresh flow.
- All forms must mirror backend field names and validation rules.
- All pages must include loading, empty, success, and error states where relevant.
- Frontend developers must not change backend code directly. If a frontend task requires a backend change, create a backend ticket, document the blocker clearly, and wait for the backend team to fix it before continuing that dependency.
- After a ticket is completed, move its file to the `done` folder only after all tests pass and functionality works 100%.

---

## Suggested Folder Structure

```bash
src/
  app/
  assets/
  components/
    ui/
    layout/
    feedback/
    forms/
  features/
    auth/
    profile/
    dashboard/
    plans/
    workouts/
    progress/
  hooks/
  lib/
  pages/
  routes/
  services/
  store/
  utils/
```

---

# Suggested Build Order

1. FE-001 to FE-018  
2. FE-019 to FE-028  
3. FE-029 to FE-040  
4. FE-041 to FE-051  
5. FE-052 to FE-065  
6. FE-066 to FE-080  

---

# Final Instruction to the Frontend Developer

Do not treat these tickets as optional ideas. This is the full frontend scope.

The frontend must:
- match the backend exactly
- use centralized Axios and token handling
- use reusable global UI components
- be mobile first
- be minimal and user friendly
- be modular and production ready
- avoid duplicated UI and logic
- handle loading, empty, success, and error states properly
- never modify backend code; backend gaps must be handled by filing a backend ticket and waiting for the backend fix before continuing that blocked frontend work.

A developer should be able to take this backlog from top to bottom and complete the frontend without needing extra product clarification.

---

# Endpoint Quick Reference

## Auth
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/refresh-token`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `GET /auth/me`

## Profile
- `GET /profile`
- `POST /profile`
- `PUT /profile`

## Dashboard
- `GET /dashboard/me`

## Plans
- `GET /plan-statuses`
- `GET /workout-plans`
- `GET /workout-plans/:planId`
- `GET /users/:userId/workout-plans`
- `GET /workout-plans/:planId/weeks`
- `GET /workout-plan-weeks/:planWeekId`
- `GET /workout-plan-weeks/:planWeekId/days`
- `GET /workout-plan-days/:planDayId/exercises`

## Workouts
- `GET /users/:userId/workout-sessions/today`
- `GET /users/:userId/workout-sessions/upcoming`
- `GET /users/:userId/workout-sessions/history`
- `GET /workout-sessions/:sessionId`
- `PATCH /workout-sessions/:sessionId/status`
- `POST /workout-sessions/:sessionId/start`
- `POST /workout-sessions/:sessionId/finish`
- `POST /workout-sessions/:sessionId/cancel`
- `POST /workout-sessions/:sessionId/skip`
- `GET /workout-sessions/:sessionId/exercises`
- `GET /workout-session-exercises/:sessionExerciseId`
- `GET /workout-session-exercises/:sessionExerciseId/sets`
- `PATCH /workout-set-logs/:setLogId`
- `PATCH /workout-set-logs/:setLogId/status`

## Progress / Body Metrics
- `GET /users/:userId/body-metrics`
- `GET /users/:userId/body-metrics/latest`
- `GET /users/:userId/body-metrics/trends`
- `POST /users/:userId/body-metrics`
- `PATCH /body-metrics/:metricId`
- `DELETE /body-metrics/:metricId`
