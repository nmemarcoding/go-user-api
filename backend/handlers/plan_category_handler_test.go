package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetPlanCategories_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/plan-categories", nil)
	rec := httptest.NewRecorder()

	GetPlanCategories(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
