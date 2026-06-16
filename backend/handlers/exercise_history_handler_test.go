package handlers

import (
	"net/http"
	"net/http/httptest"
	"strconv"
	"testing"
)

func TestGetExerciseHistory_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/history/exercises/1", nil)
	rec := httptest.NewRecorder()

	GetExerciseHistory(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetExerciseHistory_RejectsInvalidQuery(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/history/exercises/1?page=-1&per_page=0", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"exerciseId": "1"})

	GetExerciseHistory(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}

func TestExerciseRuntimeHappyPath_History(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/history/exercises/"+strconv.FormatInt(runtimeHappyPathExerciseHistoryExerciseID, 10)+"?page=1&per_page=5", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, runtimeHappyPathUserID, runtimeHappyPathEmail)
	req = withChiParams(req, map[string]string{"exerciseId": strconv.FormatInt(runtimeHappyPathExerciseHistoryExerciseID, 10)})

	GetExerciseHistory(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	data := assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items", "total", "page", "per_page", "total_pages")
	items, ok := data["items"].([]any)
	if !ok || len(items) == 0 {
		t.Fatalf("expected at least one history item, got %v", data["items"])
	}
}
