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

func TestUpdateExercise_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/exercises/1", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	UpdateExercise(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestUpdateExercise_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/exercises/1", bytes.NewBufferString(`{"name":"Bench Press","slug":"bench-press","primary_muscle_group_id":1,"is_active":true}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("exerciseId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	UpdateExercise(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestUpdateExercise_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/exercises/1", bytes.NewBufferString(`{"name":"","slug":"","primary_muscle_group_id":0}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("exerciseId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, adminHappyPathEmail))

	UpdateExercise(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}
