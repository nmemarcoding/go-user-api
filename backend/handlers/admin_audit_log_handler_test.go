package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetAdminAuditLogs_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/admin/audit-logs", nil)
	rec := httptest.NewRecorder()

	GetAdminAuditLogs(rec, req)

	if rec.Code != http.StatusForbidden && rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d or %d, got %d", http.StatusForbidden, http.StatusUnauthorized, rec.Code)
	}
}

func TestGetAdminAuditLogs_ReturnsItems(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/admin/audit-logs?page=1&per_page=5", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetAdminAuditLogs(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items", "total", "page", "per_page", "total_pages")
}
