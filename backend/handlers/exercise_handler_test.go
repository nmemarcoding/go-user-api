package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetExercises_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/exercises", nil)
	rec := httptest.NewRecorder()

	GetExercises(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
