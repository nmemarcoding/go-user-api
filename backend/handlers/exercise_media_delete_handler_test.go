package handlers

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
)

func TestDeleteExerciseMedia_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/exercises/1/media/1", nil)
	rec := httptest.NewRecorder()

	DeleteExerciseMedia(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestDeleteExerciseMedia_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/exercises/1/media/1", nil)
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("exerciseId", "1")
	ctx.URLParams.Add("mediaId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	DeleteExerciseMedia(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}
