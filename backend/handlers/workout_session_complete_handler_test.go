package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestCompleteWorkoutSession_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/workouts/1/complete", nil)
	rec := httptest.NewRecorder()

	CompleteWorkoutSession(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
