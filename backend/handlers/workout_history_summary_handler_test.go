package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetWorkoutHistorySummary_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/history/workouts", nil)
	rec := httptest.NewRecorder()

	GetWorkoutHistorySummary(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetWorkoutHistorySummary_RejectsInvalidQuery(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/history/workouts?page=-1&per_page=0&start_date=bad&end_date=bad", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetWorkoutHistorySummary(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}
