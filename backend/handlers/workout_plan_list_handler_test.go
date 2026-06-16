package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetWorkoutPlans_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/plans", nil)
	rec := httptest.NewRecorder()

	GetWorkoutPlans(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
