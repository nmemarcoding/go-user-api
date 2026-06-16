package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetExerciseDifficultyLevels_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/exercise-difficulty-levels", nil)
	rec := httptest.NewRecorder()

	GetExerciseDifficultyLevels(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
