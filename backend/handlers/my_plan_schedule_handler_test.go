package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetMyPlanSchedule_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/my-plans/1/schedule", nil)
	rec := httptest.NewRecorder()

	GetMyPlanSchedule(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
