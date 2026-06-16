package handlers

import (
	"bytes"
	"context"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
)

func TestCreateBodyMeasurement_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/body-measurements", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	CreateBodyMeasurement(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestCreateBodyMeasurement_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/body-measurements", bytes.NewBufferString(`{"measurement_type_id":0,"value":-1,"unit":"","recorded_on":"bad"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	CreateBodyMeasurement(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}

func TestGetBodyMeasurement_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/body-measurements/1", nil)
	rec := httptest.NewRecorder()

	GetBodyMeasurement(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestUpdateBodyMeasurement_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/body-measurements/1", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	UpdateBodyMeasurement(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestPatchBodyMeasurement_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/body-measurements/1", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	PatchBodyMeasurement(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestPatchBodyMeasurement_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/body-measurements/1", bytes.NewBufferString(`{"unknown_field":"x"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	PatchBodyMeasurement(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}

func TestDeleteBodyMeasurement_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/body-measurements/1", nil)
	rec := httptest.NewRecorder()

	DeleteBodyMeasurement(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestDeleteBodyMeasurement_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/body-measurements/bad", nil)
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("measurementId", "bad")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))

	DeleteBodyMeasurement(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}
