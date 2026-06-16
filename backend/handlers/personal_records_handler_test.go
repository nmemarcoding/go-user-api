package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetPersonalRecords_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/personal-records", nil)
	rec := httptest.NewRecorder()

	GetPersonalRecords(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetPersonalRecords_ReturnsItems(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/personal-records", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetPersonalRecords(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	data := assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items")
	items, ok := data["items"].([]any)
	if !ok {
		t.Fatalf("expected items array, got %T", data["items"])
	}
	if data["items"] == nil {
		t.Fatalf("expected items list, got nil")
	}
	_ = items
}
