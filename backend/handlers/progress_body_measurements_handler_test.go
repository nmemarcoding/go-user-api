package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetProgressBodyMeasurements_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/progress/body-measurements", nil)
	rec := httptest.NewRecorder()

	GetProgressBodyMeasurements(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetProgressBodyMeasurements_RejectsInvalidQuery(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/progress/body-measurements?measurement_type_id=bad&range=bad", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetProgressBodyMeasurements(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}

func TestGetProgressBodyMeasurements_ReturnsItems(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/progress/body-measurements?range=30d", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetProgressBodyMeasurements(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "range", "items")
}
