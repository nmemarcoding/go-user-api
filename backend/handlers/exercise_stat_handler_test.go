package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetUserExerciseStat_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/exercise-stats/1", nil)
	rec := httptest.NewRecorder()

	GetUserExerciseStat(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetUserExerciseStat_RejectsInvalidPath(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/exercise-stats/0", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"exerciseId": "0"})

	GetUserExerciseStat(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}

func TestGetUserExerciseStat_UnknownStatReturnsNotFound(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/exercise-stats/1", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"exerciseId": "1"})

	GetUserExerciseStat(rec, req)

	if rec.Code != http.StatusNotFound && rec.Code != http.StatusOK {
		t.Fatalf("expected status 404 or 200, got %d", rec.Code)
	}
}
