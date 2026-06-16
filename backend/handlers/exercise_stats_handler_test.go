package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetUserExerciseStats_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/exercise-stats", nil)
	rec := httptest.NewRecorder()

	GetUserExerciseStats(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetUserExerciseStats_RejectsInvalidQuery(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/exercise-stats?page=-1&per_page=0", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetUserExerciseStats(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}

func TestExerciseStatsRuntimeHappyPath_List(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/exercise-stats?page=1&per_page=10", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, runtimeHappyPathUserID, runtimeHappyPathEmail)

	GetUserExerciseStats(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	data := assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items", "total", "page", "per_page", "total_pages")
	items, ok := data["items"].([]any)
	if !ok {
		t.Fatalf("expected items array, got %T", data["items"])
	}
	if data["total"] == nil || data["page"] == nil || data["per_page"] == nil || data["total_pages"] == nil {
		t.Fatalf("expected pagination metadata, got %v", data)
	}
	if len(items) > 0 {
		first, ok := items[0].(map[string]any)
		if !ok || first["exercise"] == nil {
			t.Fatalf("expected exercise payload when items exist, got %v", items[0])
		}
	}
}
