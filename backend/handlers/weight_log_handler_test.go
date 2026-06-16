package handlers

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
)

func TestCreateMyWeightLog_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/weight-logs", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	CreateMyWeightLog(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestCreateMyWeightLog_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/weight-logs", bytes.NewBufferString(`{"weight_value":-1,"weight_unit":"","recorded_on":"bad"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	CreateMyWeightLog(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}

	var body struct {
		Errors map[string][]string `json:"errors"`
	}

	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if _, ok := body.Errors["weight_value"]; !ok {
		t.Fatalf("expected weight_value validation error")
	}
}

func TestUpdateMyWeightLog_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/weight-logs/1", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	UpdateMyWeightLog(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestUpdateMyWeightLog_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/weight-logs/1", bytes.NewBufferString(`{"weight_value":0,"weight_unit":"","recorded_on":"bad"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("weightLogId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))

	UpdateMyWeightLog(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}

	var body struct {
		Errors map[string][]string `json:"errors"`
	}

	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if _, ok := body.Errors["weight_value"]; !ok {
		t.Fatalf("expected weight_value validation error")
	}
}

func TestPatchMyWeightLog_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/weight-logs/1", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	PatchMyWeightLog(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestPatchMyWeightLog_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/weight-logs/1", bytes.NewBufferString(`{"unknown_field":"x"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("weightLogId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))

	PatchMyWeightLog(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestPatchMyWeightLog_EmptyBody(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/weight-logs/1", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("weightLogId", "1")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))

	PatchMyWeightLog(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}

func TestDeleteMyWeightLog_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/weight-logs/1", nil)
	rec := httptest.NewRecorder()

	DeleteMyWeightLog(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestDeleteMyWeightLog_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/weight-logs/abc", nil)
	rec := httptest.NewRecorder()

	ctx := chi.NewRouteContext()
	ctx.URLParams.Add("weightLogId", "abc")
	req = req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))

	DeleteMyWeightLog(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}

func TestGetWeightProgressSummary_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/weight-progress", nil)
	rec := httptest.NewRecorder()

	GetWeightProgressSummary(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
