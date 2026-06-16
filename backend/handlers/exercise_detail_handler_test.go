package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetExercise_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/exercises/1", nil)
	rec := httptest.NewRecorder()

	GetExercise(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
