package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetProgressBodyWeight_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/progress/body-weight", nil)
	rec := httptest.NewRecorder()

	GetProgressBodyWeight(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetProgressBodyWeight_ReturnsItems(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/progress/body-weight", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetProgressBodyWeight(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items")
}
