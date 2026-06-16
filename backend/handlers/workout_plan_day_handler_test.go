package handlers

import (
	"bytes"
	"context"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
)

func TestGetWorkoutPlanDays_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/plans/1/days", nil)
	rec := httptest.NewRecorder()

	GetWorkoutPlanDays(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetWorkoutPlanDay_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/plans/1/days/1", nil)
	rec := httptest.NewRecorder()

	GetWorkoutPlanDay(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetWorkoutPlanDayExercises_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/plans/1/days/1/exercises", nil)
	rec := httptest.NewRecorder()

	GetWorkoutPlanDayExercises(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetWorkoutPlanDayExercise_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/plans/1/days/1/exercises/1", nil)
	rec := httptest.NewRecorder()

	GetWorkoutPlanDayExercise(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetWorkoutPlanDayExerciseSets_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/plans/1/days/1/exercises/1/sets", nil)
	rec := httptest.NewRecorder()

	GetWorkoutPlanDayExerciseSets(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetWorkoutPlanDayExerciseSet_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/plans/1/days/1/exercises/1/sets/1", nil)
	rec := httptest.NewRecorder()

	GetWorkoutPlanDayExerciseSet(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestUpdateWorkoutPlanDayExerciseSet_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/plans/1/days/1/exercises/1/sets/1", bytes.NewBufferString(`{"set_number":1,"target_reps_min":8,"target_reps_max":10,"target_weight_value":null,"target_weight_unit":null,"rest_seconds":90}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("planId", "1")
	ctx.URLParams.Add("planDayId", "1")
	ctx.URLParams.Add("planDayExerciseId", "1")
	ctx.URLParams.Add("planSetId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	UpdateWorkoutPlanDayExerciseSet(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestPatchWorkoutPlanDayExerciseSet_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/plans/1/days/1/exercises/1/sets/1", bytes.NewBufferString(`{"rest_seconds":60}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("planId", "1")
	ctx.URLParams.Add("planDayId", "1")
	ctx.URLParams.Add("planDayExerciseId", "1")
	ctx.URLParams.Add("planSetId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	PatchWorkoutPlanDayExerciseSet(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestDeleteWorkoutPlanDayExerciseSet_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/plans/1/days/1/exercises/1/sets/1", nil)
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("planId", "1")
	ctx.URLParams.Add("planDayId", "1")
	ctx.URLParams.Add("planDayExerciseId", "1")
	ctx.URLParams.Add("planSetId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	DeleteWorkoutPlanDayExerciseSet(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestCreateWorkoutPlanDayExerciseSet_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/plans/1/days/1/exercises/1/sets", bytes.NewBufferString(`{"set_number":1,"target_reps_min":8,"target_reps_max":10,"target_weight_value":null,"target_weight_unit":null,"rest_seconds":90}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("planId", "1")
	ctx.URLParams.Add("planDayId", "1")
	ctx.URLParams.Add("planDayExerciseId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	CreateWorkoutPlanDayExerciseSet(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestCreateWorkoutPlanDayExercise_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/plans/1/days/1/exercises", bytes.NewBufferString(`{"exercise_id":1,"order_index":1,"notes":null,"default_rest_seconds":90}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("planId", "1")
	ctx.URLParams.Add("planDayId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	CreateWorkoutPlanDayExercise(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestUpdateWorkoutPlanDayExercise_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/plans/1/days/1/exercises/1", bytes.NewBufferString(`{"exercise_id":1,"order_index":1,"notes":null,"default_rest_seconds":90}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("planId", "1")
	ctx.URLParams.Add("planDayId", "1")
	ctx.URLParams.Add("planDayExerciseId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	UpdateWorkoutPlanDayExercise(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestPatchWorkoutPlanDayExercise_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/plans/1/days/1/exercises/1", bytes.NewBufferString(`{"notes":"patched"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("planId", "1")
	ctx.URLParams.Add("planDayId", "1")
	ctx.URLParams.Add("planDayExerciseId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	PatchWorkoutPlanDayExercise(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestDeleteWorkoutPlanDayExercise_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/plans/1/days/1/exercises/1", nil)
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("planId", "1")
	ctx.URLParams.Add("planDayId", "1")
	ctx.URLParams.Add("planDayExerciseId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	DeleteWorkoutPlanDayExercise(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestReorderWorkoutPlanDayExercises_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/plans/1/days/1/exercises/reorder", bytes.NewBufferString(`{"items":[{"id":1,"order_index":1},{"id":2,"order_index":2}]}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("planId", "1")
	ctx.URLParams.Add("planDayId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	ReorderWorkoutPlanDayExercises(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestCreateWorkoutPlanDay_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/plans/1/days", bytes.NewBufferString(`{"day_number":1,"title":"Day 1","description":"Upper body focus"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("planId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	CreateWorkoutPlanDay(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestUpdateWorkoutPlanDay_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/plans/1/days/1", bytes.NewBufferString(`{"day_number":1,"title":"Day 1","description":"Upper body focus"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("planId", "1")
	ctx.URLParams.Add("planDayId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	UpdateWorkoutPlanDay(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestPatchWorkoutPlanDay_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/plans/1/days/1", bytes.NewBufferString(`{"title":"Day 1"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("planId", "1")
	ctx.URLParams.Add("planDayId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	PatchWorkoutPlanDay(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestDeleteWorkoutPlanDay_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/plans/1/days/1", nil)
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("planId", "1")
	ctx.URLParams.Add("planDayId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	DeleteWorkoutPlanDay(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}
