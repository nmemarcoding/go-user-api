package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetEquipmentTypes_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/equipment-types", nil)
	rec := httptest.NewRecorder()

	GetEquipmentTypes(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
