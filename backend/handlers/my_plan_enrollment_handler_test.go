package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetMyPlanEnrollments_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/my-plans", nil)
	rec := httptest.NewRecorder()

	GetMyPlanEnrollments(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
