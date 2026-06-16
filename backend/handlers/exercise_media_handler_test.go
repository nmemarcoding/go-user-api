package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetExerciseMedia_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/exercises/1/media", nil)
	rec := httptest.NewRecorder()

	GetExerciseMedia(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
