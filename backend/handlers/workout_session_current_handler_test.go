package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetCurrentWorkoutSession_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/workouts/current", nil)
	rec := httptest.NewRecorder()

	GetCurrentWorkoutSession(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
