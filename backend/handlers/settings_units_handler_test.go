package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetSettingsUnits_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/settings/units", nil)
	rec := httptest.NewRecorder()

	GetSettingsUnits(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetSettingsUnits_ReturnsUnits(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/settings/units", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetSettingsUnits(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "allowed_weight_units", "allowed_height_units")
}
