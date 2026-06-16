package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestDeleteExercise_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/exercises/1", nil)
	rec := httptest.NewRecorder()

	DeleteExercise(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
