package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetBodyMeasurements_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/body-measurements", nil)
	rec := httptest.NewRecorder()

	GetBodyMeasurements(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
