package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetProgressFrequency_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/progress/frequency", nil)
	rec := httptest.NewRecorder()

	GetProgressFrequency(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetProgressFrequency_ReturnsChartItems(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/progress/frequency", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetProgressFrequency(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "range", "granularity", "items")
}
