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

func TestCreateWorkoutPlanHandler_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/plans", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	CreateWorkoutPlanHandler(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestCreateWorkoutPlanHandler_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/plans", bytes.NewBufferString(`{"name":"Beginner Full Body","slug":"beginner-full-body","category_id":4,"days_per_week":3,"is_active":true}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	CreateWorkoutPlanHandler(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestCreateWorkoutPlanHandler_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/plans", bytes.NewBufferString(`{"name":"","slug":"","category_id":0,"days_per_week":0}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, adminHappyPathEmail))

	CreateWorkoutPlanHandler(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}
