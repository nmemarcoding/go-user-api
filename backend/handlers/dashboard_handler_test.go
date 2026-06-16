package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetDashboardSummary_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/dashboard", nil)
	rec := httptest.NewRecorder()

	GetDashboardSummary(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
