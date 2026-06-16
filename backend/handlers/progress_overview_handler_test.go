package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetProgressOverview_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/progress/overview", nil)
	rec := httptest.NewRecorder()

	GetProgressOverview(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetProgressOverview_ReturnsMetrics(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/progress/overview", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetProgressOverview(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "workouts_completed", "total_volume", "current_streak")
}
