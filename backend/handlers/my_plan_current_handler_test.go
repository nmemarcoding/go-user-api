package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetCurrentMyPlan_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/my-plans/current", nil)
	rec := httptest.NewRecorder()

	GetCurrentMyPlan(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
