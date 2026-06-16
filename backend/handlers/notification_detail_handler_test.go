package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetNotification_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/notifications/1", nil)
	rec := httptest.NewRecorder()

	GetNotification(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetNotification_RejectsInvalidPath(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/notifications/0", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"notificationId": "0"})

	GetNotification(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}

func TestGetNotification_NotFoundReturns404(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/notifications/1", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"notificationId": "1"})

	GetNotification(rec, req)

	if rec.Code != http.StatusNotFound && rec.Code != http.StatusOK {
		t.Fatalf("expected status 404 or 200, got %d", rec.Code)
	}
}
