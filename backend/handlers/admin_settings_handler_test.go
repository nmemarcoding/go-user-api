package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetAdminSettings_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/admin/settings", nil)
	rec := httptest.NewRecorder()

	GetAdminSettings(rec, req)

	if rec.Code != http.StatusForbidden && rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d or %d, got %d", http.StatusForbidden, http.StatusUnauthorized, rec.Code)
	}
}

func TestGetAdminSettings_ReturnsItems(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/admin/settings", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetAdminSettings(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items")
}
