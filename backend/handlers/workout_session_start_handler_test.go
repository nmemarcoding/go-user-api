package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestStartWorkoutSession_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/workouts", nil)
	rec := httptest.NewRecorder()

	StartWorkoutSession(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
