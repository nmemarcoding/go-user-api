package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetMuscleGroups_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/muscle-groups", nil)
	rec := httptest.NewRecorder()

	GetMuscleGroups(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
