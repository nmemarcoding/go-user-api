package handlers

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestUpdateAdminSetting_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/admin/settings/test", strings.NewReader(`{"setting_value":"x"}`))
	rec := httptest.NewRecorder()

	UpdateAdminSetting(rec, req)

	if rec.Code != http.StatusForbidden && rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d or %d, got %d", http.StatusForbidden, http.StatusUnauthorized, rec.Code)
	}
}

func TestUpdateAdminSetting_RejectsInvalidBody(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/admin/settings/test", strings.NewReader(`{}`))
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"settingKey": "test"})

	UpdateAdminSetting(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}
