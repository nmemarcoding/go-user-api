# 🏋️ Workout Fitness Application - Project Analysis

**Project Manager Overview** | Comprehensive Technical Documentation

---

## 📋 Project Summary

This is a **full-stack workout/fitness tracking application** that allows users to:
- Create and manage personalized workout plans
- Track exercises with sets, reps, and weight
- Monitor progress with body weight and body measurements
- Access pre-built workout plans organized by difficulty and category
- Track workout history and personal records
- Admin dashboard for user management and monitoring

**Status**: Active Development | ~170+ API endpoints | Fully functional demo-ready application

---

## 🏗️ Architecture Overview

```
Workout Fitness App
├── Backend (Go)
│   ├── API Server (Chi Router)
│   ├── MySQL Database
│   ├── JWT Authentication
│   └── RESTful Endpoints
│
└── Frontend (React)
    ├── React 19
    ├── Zustand State Management
    ├── Tailwind CSS Styling
    └── Recharts for data visualization
```

### Communication Flow
- **Frontend** → HTTP Requests (Axios) → **Backend API** → **MySQL Database**
- Backend runs on `http://localhost:8080`
- Frontend proxy configured to hit backend at localhost:8080

---

## 🔧 Backend Stack

### Language & Framework
- **Language**: Go 1.26.1
- **HTTP Router**: Chi v5.2.5 (lightweight, modular)
- **Database**: MySQL with `database/sql` (no ORM)
- **Authentication**: JWT (golang-jwt/jwt)
- **Encryption**: golang.org/x/crypto

### Backend Directory Structure
```
backend/
├── main.go                 # Entry point, server setup
├── router/router.go       # All route definitions (~180 routes)
├── config/db.go          # MySQL connection setup
├── middleware/
│   └── auth_middleware.go # JWT verification
├── handlers/              # HTTP request handlers (~170 files)
│   ├── auth_*.go         # Authentication endpoints
│   ├── workout_*.go      # Workout management
│   ├── exercise_*.go     # Exercise management
│   ├── plan_*.go         # Workout plan management
│   ├── dashboard_*.go    # Dashboard/analytics
│   ├── progress_*.go     # Progress tracking
│   ├── admin_*.go        # Admin panel
│   └── *_test.go         # Test files
├── services/              # Business logic (~40 services)
│   ├── user_service.go
│   ├── workout_plan_service.go
│   ├── exercise_service.go
│   ├── progress_*.go     # Progress calculation services
│   └── admin_service.go
├── models/                # Data structures (~30 models)
│   ├── user.go
│   ├── workout_plan.go
│   ├── exercise.go
│   ├── workout_session.go
│   └── [other models]
├── utils/
│   ├── jwt.go           # JWT token generation
│   └── session_tokens.go # Session management
└── go.mod, go.sum        # Dependencies
```

### Key Dependencies
- `github.com/go-chi/chi/v5` - HTTP router
- `github.com/golang-jwt/jwt/v5` - JWT authentication
- `github.com/go-sql-driver/mysql` - MySQL driver
- `github.com/joho/godotenv` - Environment configuration
- `golang.org/x/crypto` - Password hashing

---

## 🌐 API Endpoints (170+ routes)

### Authentication (Public)
```
POST   /auth/register
POST   /auth/login
POST   /auth/forgot-password
POST   /auth/reset-password
POST   /auth/verify-email
POST   /auth/refresh          # Token refresh
```

### Protected Routes (Require JWT Token)

#### User Profile
```
GET    /profile
POST   /profile               # Create profile
PUT    /profile               # Update full profile
PATCH  /profile               # Partial update
DELETE /profile               # Delete account
```

#### Dashboard & Analytics
```
GET    /dashboard             # Dashboard summary
GET    /dashboard/stats       # Dashboard statistics
```

#### Progress Tracking
```
GET    /progress/overview     # Overall progress
GET    /progress/volume       # Volume progress (total weight lifted)
GET    /progress/frequency    # Exercise frequency
GET    /progress/body-weight  # Body weight trends
GET    /progress/body-measurements # Measurements tracking
```

#### Weight Management
```
POST   /weight-logs           # Log weight entry
GET    /weight-logs           # Get weight history
PUT    /weight-logs/{id}      # Update weight entry
PATCH  /weight-logs/{id}      # Partial weight update
DELETE /weight-logs/{id}      # Delete weight entry
GET    /weight-progress       # Weight progress summary
```

#### Exercises (Master Data)
```
GET    /exercises             # List all exercises
GET    /exercises/{id}        # Exercise details
POST   /exercises             # Create custom exercise
PUT    /exercises/{id}        # Update exercise
PATCH  /exercises/{id}        # Partial update
DELETE /exercises/{id}        # Delete exercise
GET    /exercises/{id}/media  # Exercise media (images/videos)
POST   /exercises/{id}/media  # Add exercise media
PATCH  /exercises/{id}/media/{mediaId}
DELETE /exercises/{id}/media/{mediaId}
GET    /exercise-stats        # User exercise statistics
GET    /exercise-stats/{id}   # Specific exercise stats
GET    /history/exercises/{id} # Exercise history
```

#### Exercise Master Data
```
GET    /muscle-groups         # All muscle groups
GET    /equipment-types       # Available equipment
GET    /exercise-difficulty-levels # Difficulty levels
GET    /body-measurement-types # Measurement types
```

#### Workout Plans (Templates)
```
GET    /plans                 # List all workout plans
POST   /plans                 # Create new plan
GET    /plans/{planId}        # Plan details
PUT    /plans/{planId}        # Update plan
PATCH  /plans/{planId}        # Partial update
DELETE /plans/{planId}        # Delete plan
GET    /plans/{planId}/days   # Plan's workout days
POST   /plans/{planId}/days   # Add day to plan
GET    /plans/{planId}/days/{dayId} # Day details
PUT    /plans/{planId}/days/{dayId} # Update day
PATCH  /plans/{planId}/days/{dayId}
DELETE /plans/{planId}/days/{dayId}
# ... nested exercise endpoints under days
```

#### My Plans (User Enrollments)
```
GET    /plan-categories       # Plan categories
GET    /my-plans              # User's enrolled plans
POST   /my-plans              # Enroll in plan
GET    /my-plans/current      # Currently active plan
GET    /my-plans/current/today # Today's workout status
GET    /my-plans/current/week  # Current week schedule
GET    /my-plans/{enrollmentId} # Specific enrollment details
PUT    /my-plans/{enrollmentId}
PATCH  /my-plans/{enrollmentId}
DELETE /my-plans/{enrollmentId}
POST   /my-plans/{enrollmentId}/cancel
POST   /my-plans/{enrollmentId}/complete
# ... schedule management
```

#### Workout Sessions (Active Workouts)
```
GET    /workouts              # Workout history
GET    /workouts/current      # Currently active session
POST   /workouts              # Start new session
GET    /workouts/{id}         # Session details
PUT    /workouts/{id}         # Update session
PATCH  /workouts/{id}         # Partial update
DELETE /workouts/{id}         # Delete session
POST   /workouts/{id}/abandon # Abandon session
POST   /workouts/{id}/complete # Complete session

# Exercises within session
GET    /workouts/{id}/exercises
GET    /workouts/{id}/exercises/{exId}
POST   /workouts/{id}/exercises
PUT    /workouts/{id}/exercises/{exId}
PATCH  /workouts/{id}/exercises/{exId}
DELETE /workouts/{id}/exercises/{exId}
POST   /workouts/{id}/exercises/reorder

# Sets within exercise
GET    /workouts/{id}/exercises/{exId}/sets
GET    /workouts/{id}/exercises/{exId}/sets/{setId}
POST   /workouts/{id}/exercises/{exId}/sets
PUT    /workouts/{id}/exercises/{exId}/sets/{setId}
PATCH  /workouts/{id}/exercises/{exId}/sets/{setId}
DELETE /workouts/{id}/exercises/{exId}/sets/{setId}
POST   /workouts/{id}/exercises/{exId}/sets/{setId}/complete
POST   /workouts/{id}/exercises/{exId}/sets/{setId}/uncomplete
POST   /workouts/{id}/exercises/{exId}/sets/{setId}/rest/complete
POST   /workouts/{id}/exercises/{exId}/sets/{setId}/rest/skip

# Session navigation
GET    /workouts/{id}/next-exercise
GET    /workouts/{id}/next-set
GET    /workouts/{id}/progress
GET    /workouts/{id}/summary
```

#### Notifications
```
GET    /notifications         # List notifications
GET    /notifications/{id}    # Notification details
POST   /notifications/{id}/read
POST   /notifications/{id}/unread
POST   /notifications/read-all
DELETE /notifications/{id}
```

#### Admin Panel (Role-based)
```
GET    /admin/users           # List all users
GET    /admin/users/{id}      # User details
PATCH  /admin/users/{id}/status # Update user status
GET    /admin/audit-logs      # Audit log
GET    /admin/settings        # Admin settings
PATCH  /admin/settings/{key}  # Update setting
POST   /admin/notifications   # Send admin notification
```

#### Utility
```
GET    /health                # Health check
GET    /ready                 # Readiness check
GET    /auth/me               # Current user info
POST   /auth/change-password
POST   /auth/logout
POST   /auth/resend-verification
GET    /personal-records      # User's PRs
GET    /personal-records/{id}
GET    /history/workouts      # Workout history summary
```

---

## 📊 Database Models (30+ models)

### Core User Management
- **User**: Email, password, role, status, verification
- **User Profile**: Name, age, gender, height, weight
- **User Session**: Session tokens, JWT management
- **Role**: User roles (regular, admin, etc.)

### Workout Plans & Structure
- **WorkoutPlan**: Template plans with metadata
- **PlanCategory**: Plan categories (strength, cardio, etc.)
- **WorkoutPlanDay**: Days within a plan
- **WorkoutPlanDayExercise**: Exercises on plan days
- **WorkoutPlanDayExerciseSet**: Sets/reps templates

### Exercises
- **Exercise**: Custom exercises created by users
- **ExerciseMedia**: Images/videos for exercises
- **MuscleGroup**: Target muscle groups
- **EquipmentType**: Available equipment
- **ExerciseDifficultyLevel**: Difficulty classification

### Workout Execution
- **WorkoutSession**: Active or completed workouts
- **WorkoutSessionExercise**: Exercises in a session
- **WorkoutSessionSet**: Sets completed in a session

### Progress Tracking
- **UserBodyMeasurement**: Body measurements over time
- **UserBodyMeasurementType**: Measurement types (chest, waist, etc.)
- **UserWeightLog**: Weight tracking
- **UserExerciseStat**: Exercise statistics
- **UserExercisePersonalRecord**: Personal records per exercise

### User Plans
- **UserPlanEnrollment**: User's plan enrollments
- **UserPlanScheduleDay**: User's custom schedule

### System
- **Notification**: User notifications
- **AuditLog**: Admin audit trail
- **AppSetting**: Application configuration
- **EmailVerificationToken**: Email verification
- **PasswordReset**: Password reset tokens

---

## 💻 Frontend Stack

### Language & Frameworks
- **React**: 19.2.5 (latest)
- **Routing**: react-router-dom v7.14.2
- **State Management**: Zustand v5.0.12
- **HTTP Client**: Axios v1.15.2
- **Styling**: Tailwind CSS v3.4.17
- **Charts**: Recharts v3.8.1

### Frontend Directory Structure
```
src/
├── App.js                    # Root component with auth bootstrap
├── index.js                  # React DOM entry
├── routes/
│   ├── AppRoutes.js         # Route definitions
│   ├── ProtectedRoute.js    # Auth-protected route wrapper
│   └── ProfileGate.js       # Profile completion gate
├── pages/                    # Page components (~15 pages)
│   ├── HomePage.js
│   ├── LoginPage.js
│   ├── RegisterPage.js
│   ├── ForgotPasswordPage.js
│   ├── ResetPasswordPage.js
│   ├── ProfilePage.js
│   ├── CreateProfilePage.js
│   ├── EditProfilePage.js
│   ├── WorkoutPage.js       # Active workout tracking
│   ├── PlansPage.js         # Browse plans
│   ├── PlanDetailPage.js    # Plan details
│   ├── ExercisesPage.js     # Exercise library
│   ├── ProgressPage.js      # Progress analytics
│   └── NotFoundPage.js
├── layouts/
│   ├── AppLayout.js         # Main app layout
│   └── AuthLayout.js        # Auth pages layout
├── components/
│   ├── layout/              # Layout components
│   │   ├── AppHeader.js
│   │   ├── BottomNav.js    # Mobile bottom navigation
│   │   ├── DesktopSidebar.js
│   │   ├── MobileMenuDrawer.js
│   │   ├── PageHeader.js
│   │   └── SectionHeader.js
│   ├── feedback/            # User feedback components
│   │   ├── Toast.js
│   │   ├── Loader.js
│   │   ├── Skeleton.js
│   │   ├── EmptyState.js
│   │   ├── RouteErrorBoundary.js
│   │   └── InlineError.js
│   ├── forms/               # Form components
│   │   ├── Input.js
│   │   ├── PasswordInput.js
│   │   ├── Select.js
│   │   ├── Checkbox.js
│   │   ├── RadioGroup.js
│   │   ├── Textarea.js
│   │   └── HeightField.js
│   ├── ui/                  # UI components
│   │   ├── Button.js
│   │   └── Card.js
│   ├── modal/
│   │   ├── Modal.js
│   │   └── ConfirmDialog.js
│   ├── workout/
│   │   └── WorkoutExerciseItem.js
│   ├── progress/
│   │   ├── WeightHistoryChart.js
│   │   └── RecentWeightLogsList.js
│   ├── weight/
│   │   └── WeightLogModal.js
│   └── FullScreenLoader.js
├── services/                # API integration (~10 services)
│   ├── api.js              # Axios instance with interceptors
│   ├── apiHelpers.js       # Response handling
│   ├── auth.js             # Auth endpoints
│   ├── profile.js          # Profile endpoints
│   ├── workouts.js         # Workout endpoints
│   ├── exercises.js        # Exercise endpoints
│   ├── plans.js            # Plan endpoints
│   ├── dashboard.js        # Dashboard endpoints
│   ├── progress.js         # Progress endpoints
│   └── tokenStorage.js     # Token persistence
├── store/                   # Zustand stores
│   ├── authStore.js        # Auth state (session, token, user)
│   └── profileStore.js     # Profile state
├── hooks/
│   └── useLogout.js        # Logout hook
├── utils/                   # Utilities
│   ├── formatters.js       # Number/date formatting
│   ├── apiError.js         # Error handling
│   ├── classNames.js       # CSS class utilities
│   ├── height.js           # Height conversion utilities
│   └── weekdays.js         # Weekday utilities
├── config/
│   ├── appConfig.js        # App configuration
│   └── env.js              # Environment variables
├── data/
│   └── gymverseMock.js     # Mock data for development
└── index.css               # Global styles
```

### Key Frontend Features
1. **Authentication**: Login, Register, Password Reset, Email Verification
2. **Profile Management**: Create/Edit profile with height, weight, age
3. **Workout Tracking**: Active session with exercise/set tracking
4. **Plan Management**: Browse plans, enroll, customize schedule
5. **Exercise Library**: Browse, create, and manage exercises
6. **Progress Analytics**: Charts for weight, volume, frequency
7. **Responsive Design**: Mobile-first with Tailwind CSS
8. **State Management**: Zustand for auth and profile persistence

---

## 🔐 Authentication & Security

### JWT Flow
1. User logs in → Backend generates `access_token` + `refresh_token`
2. Frontend stores tokens (localStorage via tokenStorage service)
3. Axios interceptor adds `Authorization: Bearer <token>` header
4. Backend `AuthMiddleware` verifies token on protected routes
5. Token refresh endpoint provides new access token without re-login

### Protected Routes
- All routes except `/health`, `/ready`, `/auth/*` require valid JWT
- Middleware extracts user ID from token claims
- User ID used to query/filter data (isolation)

---

## 📱 Frontend Flow

### App Initialization
```
App.js bootstraps session
  ↓
useAuthStore.bootstrapSession()
  ↓
Calls getCurrentUser() (requires valid token)
  ↓
If success: Load AppRoutes
If fail: Load public routes (Login/Register)
```

### Key Routes
- `/login`, `/register` → AuthLayout
- `/forgot-password`, `/reset-password` → AuthLayout
- `/` → Dashboard (protected)
- `/workouts`, `/workouts/current` → Workout tracking
- `/plans`, `/plans/:id` → Plan management
- `/exercises` → Exercise library
- `/progress` → Analytics & tracking
- `/profile` → User profile

---

## 🚀 Getting Started

### Backend Setup
```bash
cd backend
cp .env.example .env
# Configure: DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_NAME, JWT_SECRET
go run main.go
# Server runs on http://localhost:8080
```

### Frontend Setup
```bash
cd frontend
npm install
# Backend proxy configured in package.json to http://localhost:8080
npm start
# App runs on http://localhost:3000
```

### Database
- MySQL database required
- Create database and tables (schema not shown in codebase, assume migrations exist)
- Connection string configured via `.env`

---

## 📊 Current Codebase Stats

| Metric | Count |
|--------|-------|
| **Backend Go Files** | ~200+ |
| **Frontend JS/JSX Files** | ~75 |
| **API Endpoints** | ~170+ |
| **Database Models** | ~30 |
| **Handler Files** | ~170 |
| **Service Files** | ~40+ |
| **Frontend Pages** | ~15 |
| **Frontend Components** | ~30+ |
| **Test Files** | Many (*_test.go files) |

---

## 🎯 Key Design Patterns

### Backend
1. **Handler → Service → Database** pattern
2. **Middleware-based auth** (Chi middleware)
3. **Struct validation** on models
4. **Raw SQL** (no ORM)
5. **Table-driven tests** (TestCase slices)

### Frontend
1. **Protected Route wrappers** (ProtectedRoute, ProfileGate)
2. **Service layer** for API calls (Axios-based)
3. **Zustand stores** for state (minimal boilerplate)
4. **Component hierarchy** (Layouts → Pages → Components)
5. **Error boundaries** and loading states

---

## ⚠️ Project Guidelines (from AGENTS.md)

### Backend Development
- Use `backend/main.go` as entrypoint
- Place new packages inside `backend/` unless strong reason otherwise
- Use `go fmt` for formatting
- Run `go test ./...` before PRs
- Use `curl` to verify endpoint changes
- Never touch MySQL directly (unless explicitly asked)
- Don't commit `.env` files

### Code Style
- Exported identifiers: `PascalCase`
- Unexported helpers: `camelCase`
- Naming matches existing conventions (CreateUser, GetUsers, etc.)
- Prefer small handlers that delegate to services

### Security Notes
- Validate changes to auth, JWT, database access carefully
- Don't commit real credentials
- Middleware is required for protected routes
- JWT validation on every protected endpoint

---

## 📋 Next Steps for Development

As project manager, key areas to focus on:

1. **Database Schema Documentation** - No visible SQL schema
2. **Setup Scripts** - No DB initialization scripts visible
3. **API Documentation** - Consider OpenAPI/Swagger
4. **Error Handling** - Standardized error responses
5. **Logging & Monitoring** - Centralized logging
6. **Testing Coverage** - Ensure all services tested
7. **Frontend Error Handling** - Graceful error UI
8. **Performance** - Pagination, caching, etc.
9. **CI/CD** - Automated build and test pipeline
10. **Deployment** - Containerization (Docker)

---

## 📞 Key Contacts & Documentation

- **AGENTS.md**: Development guidelines and conventions
- **Ticket Backlogs**: 
  - `/backend tickets` - Backend work items
  - `/frontend tickets` - Frontend work items
  - `frontend_ticket_backlog_workout_app_with_endpoints.md` - Detailed frontend requirements

---

**Last Updated**: April 26, 2026 | **Status**: Actively Maintained | **Ready for Development**

