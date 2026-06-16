package handlers

import (
	"bytes"
	"context"
	"net/http"
	"net/http/httptest"
	"testing"

	"my-go-server/middleware"
)

func TestCreateExercise_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/exercises", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	CreateExercise(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestCreateExercise_RequiresAdmin(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/exercises", bytes.NewBufferString(`{"name":"Bench Press","slug":"bench-press","primary_muscle_group_id":1,"is_active":true}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := context.WithValue(req.Context(), middleware.UserIDKey, int64(1))
	ctx = context.WithValue(ctx, middleware.EmailKey, "user@example.com")
	req = req.WithContext(ctx)

	CreateExercise(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, rec.Code)
	}
}

func TestCreateExercise_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/exercises", bytes.NewBufferString(`{"name":"","slug":"","primary_muscle_group_id":0}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := context.WithValue(req.Context(), middleware.UserIDKey, int64(1))
	ctx = context.WithValue(ctx, middleware.EmailKey, adminHappyPathEmail)
	req = req.WithContext(ctx)

	CreateExercise(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}
