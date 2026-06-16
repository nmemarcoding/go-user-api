package handlers

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestUpdateAdminUserStatus_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/admin/users/1/status", strings.NewReader(`{"is_active":false}`))
	rec := httptest.NewRecorder()

	UpdateAdminUserStatus(rec, req)

	if rec.Code != http.StatusForbidden && rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d or %d, got %d", http.StatusForbidden, http.StatusUnauthorized, rec.Code)
	}
}

func TestUpdateAdminUserStatus_RejectsInvalidBody(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/admin/users/1/status", strings.NewReader(`{}`))
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"userId": "1"})

	UpdateAdminUserStatus(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}
