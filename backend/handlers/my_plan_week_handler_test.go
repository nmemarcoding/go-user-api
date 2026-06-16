package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetMyPlanCurrentWeek_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/my-plans/current/week", nil)
	rec := httptest.NewRecorder()

	GetMyPlanCurrentWeek(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
