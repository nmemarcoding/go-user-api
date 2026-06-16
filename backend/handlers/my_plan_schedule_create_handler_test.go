package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestCreateMyPlanSchedule_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/my-plans/1/schedule", nil)
	rec := httptest.NewRecorder()

	CreateMyPlanSchedule(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
