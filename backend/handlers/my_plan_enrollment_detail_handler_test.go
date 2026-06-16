package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetMyPlanEnrollment_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/my-plans/1", nil)
	rec := httptest.NewRecorder()

	GetMyPlanEnrollment(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
