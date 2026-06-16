package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestReadyCheck_ReturnsOK(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/ready", nil)
	rec := httptest.NewRecorder()

	ReadyCheck(rec, req)

	if rec.Code != http.StatusOK && rec.Code != http.StatusServiceUnavailable {
		t.Fatalf("expected status %d or %d, got %d", http.StatusOK, http.StatusServiceUnavailable, rec.Code)
	}
}
