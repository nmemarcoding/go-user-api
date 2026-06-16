package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestDeleteWorkoutSession_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/workouts/1", nil)
	rec := httptest.NewRecorder()

	DeleteWorkoutSession(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
