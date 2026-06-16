package handlers

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestPatchWorkoutSession_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/workouts/1", strings.NewReader(`{"notes":"updated"}`))
	rec := httptest.NewRecorder()

	PatchWorkoutSession(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
