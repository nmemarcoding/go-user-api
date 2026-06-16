package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetBodyMeasurementTypes_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/body-measurement-types", nil)
	rec := httptest.NewRecorder()

	GetBodyMeasurementTypes(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
