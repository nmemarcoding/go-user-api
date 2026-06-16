package handlers

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestCreateAdminNotification_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/admin/notifications", strings.NewReader(`{"user_id":1,"type":"system","title":"t","body":"b"}`))
	rec := httptest.NewRecorder()

	CreateAdminNotification(rec, req)

	if rec.Code != http.StatusForbidden && rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d or %d, got %d", http.StatusForbidden, http.StatusUnauthorized, rec.Code)
	}
}

func TestCreateAdminNotification_RejectsInvalidBody(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/admin/notifications", strings.NewReader(`{}`))
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	CreateAdminNotification(rec, req)

	if rec.Code != http.StatusBadRequest && rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status 400 or 422, got %d", rec.Code)
	}
}
