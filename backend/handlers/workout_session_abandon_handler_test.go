package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestAbandonWorkoutSession_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/workouts/1/abandon", nil)
	rec := httptest.NewRecorder()

	AbandonWorkoutSession(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
