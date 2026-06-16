package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetWorkoutHistory_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/workouts", nil)
	rec := httptest.NewRecorder()

	GetWorkoutHistory(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
