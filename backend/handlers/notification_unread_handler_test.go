package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestMarkNotificationAsUnread_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/notifications/1/unread", nil)
	rec := httptest.NewRecorder()

	MarkNotificationAsUnread(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestMarkNotificationAsUnread_RejectsInvalidPath(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/notifications/0/unread", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"notificationId": "0"})

	MarkNotificationAsUnread(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}
