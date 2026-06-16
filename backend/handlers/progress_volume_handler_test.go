package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetProgressVolume_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/progress/volume", nil)
	rec := httptest.NewRecorder()

	GetProgressVolume(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetProgressVolume_RejectsInvalidRange(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/progress/volume?range=bad", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetProgressVolume(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}

func TestGetProgressVolume_ReturnsChartItems(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/progress/volume?range=7d", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetProgressVolume(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d, body=%s", http.StatusOK, rec.Code, rec.Body.String())
	}

	assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "range", "granularity", "items")
}
