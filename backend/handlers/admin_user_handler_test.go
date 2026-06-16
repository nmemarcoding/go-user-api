package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetAdminUsers_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/admin/users", nil)
	rec := httptest.NewRecorder()

	GetAdminUsers(rec, req)

	if rec.Code != http.StatusForbidden && rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d or %d, got %d", http.StatusForbidden, http.StatusUnauthorized, rec.Code)
	}
}

func TestGetAdminUsers_ReturnsItems(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/admin/users?page=1&per_page=5", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetAdminUsers(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items", "total", "page", "per_page", "total_pages")
}
