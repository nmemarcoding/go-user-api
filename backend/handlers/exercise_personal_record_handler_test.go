package handlers

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetExercisePersonalRecords_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/exercises/1/personal-records", nil)
	rec := httptest.NewRecorder()

	GetExercisePersonalRecords(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetExercisePersonalRecordsAlias_ReturnsItems(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/personal-records/1", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, runtimeHappyPathUserID, runtimeHappyPathEmail)
	req = withChiParams(req, map[string]string{"exerciseId": fmt.Sprintf("%d", runtimeHappyPathExerciseHistoryExerciseID)})

	GetExercisePersonalRecords(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	data := assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items")
	items, ok := data["items"].([]any)
	if !ok {
		t.Fatalf("expected items array, got %T", data["items"])
	}
	if len(items) == 0 {
		t.Fatalf("expected at least one personal record, got empty list")
	}
}
