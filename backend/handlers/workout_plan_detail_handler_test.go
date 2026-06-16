package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetWorkoutPlan_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/plans/1", nil)
	rec := httptest.NewRecorder()

	GetWorkoutPlan(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
