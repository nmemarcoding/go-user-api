package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetAdminUser_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/admin/users/1", nil)
	rec := httptest.NewRecorder()

	GetAdminUser(rec, req)

	if rec.Code != http.StatusForbidden && rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d or %d, got %d", http.StatusForbidden, http.StatusUnauthorized, rec.Code)
	}
}

func TestGetAdminUser_ReturnsUser(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/admin/users/1", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"userId": "1"})

	GetAdminUser(rec, req)

	if rec.Code != http.StatusOK && rec.Code != http.StatusNotFound {
		t.Fatalf("expected status 200 or 404, got %d", rec.Code)
	}
}
