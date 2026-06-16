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

func TestPatchExerciseMedia_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/exercises/1/media/1", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	PatchExerciseMedia(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestPatchExerciseMedia_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/exercises/1/media/1", bytes.NewBufferString(`{"media_type":"image"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("exerciseId", "1")
	ctx.URLParams.Add("mediaId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, "user@example.com"))

	PatchExerciseMedia(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestPatchExerciseMedia_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/exercises/1/media/1", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("exerciseId", "1")
	ctx.URLParams.Add("mediaId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	req = req.WithContext(context.WithValue(req.Context(), middleware.EmailKey, adminHappyPathEmail))

	PatchExerciseMedia(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}
