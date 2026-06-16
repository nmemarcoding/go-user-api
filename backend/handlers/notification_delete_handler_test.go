package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestDeleteNotification_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/notifications/1", nil)
	rec := httptest.NewRecorder()

	DeleteNotification(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestDeleteNotification_RejectsInvalidPath(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/notifications/0", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"notificationId": "0"})

	DeleteNotification(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}
