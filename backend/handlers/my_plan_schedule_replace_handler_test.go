package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestReplaceMyPlanSchedule_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/my-plans/1/schedule", nil)
	rec := httptest.NewRecorder()

	ReplaceMyPlanSchedule(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
