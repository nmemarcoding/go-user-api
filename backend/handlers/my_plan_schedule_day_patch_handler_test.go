package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestPatchMyPlanScheduleDay_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/my-plans/1/schedule/1", nil)
	rec := httptest.NewRecorder()

	PatchMyPlanScheduleDay(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
