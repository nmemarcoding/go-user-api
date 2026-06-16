package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetDashboardStats_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/dashboard/stats", nil)
	rec := httptest.NewRecorder()

	GetDashboardStats(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
