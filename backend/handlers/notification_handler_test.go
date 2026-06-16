package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetNotifications_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/notifications", nil)
	rec := httptest.NewRecorder()

	GetNotifications(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetNotifications_RejectsInvalidQuery(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/notifications?page=-1&per_page=0&is_read=bad", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetNotifications(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}

func TestGetNotifications_ReturnsItems(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/notifications", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	GetNotifications(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items", "total", "page", "per_page", "total_pages")
}
