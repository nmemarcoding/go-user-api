package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestMarkAllNotificationsAsRead_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/notifications/read-all", nil)
	rec := httptest.NewRecorder()

	MarkAllNotificationsAsRead(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestMarkAllNotificationsAsRead_ReturnsSuccess(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/notifications/read-all", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)

	MarkAllNotificationsAsRead(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "updated_count")
}
