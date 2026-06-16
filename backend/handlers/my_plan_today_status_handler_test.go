package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetMyPlanTodayWorkoutStatus_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/my-plans/current/today", nil)
	rec := httptest.NewRecorder()

	GetMyPlanTodayWorkoutStatus(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
