package handlers

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"my-go-server/middleware"
)

func TestGetMyProfile_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/profile", nil)
	rec := httptest.NewRecorder()

	GetMyProfile(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestCreateMyProfile_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/profile", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	CreateMyProfile(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestCreateMyProfile_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/profile", bytes.NewBufferString(`{"first_name":"","last_name":"","height_value":-1,"height_unit":"cm","current_weight_unit":"lb"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	CreateMyProfile(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}

	var body struct {
		Errors map[string][]string `json:"errors"`
	}

	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if _, ok := body.Errors["current_weight_unit"]; !ok {
		t.Fatalf("expected current_weight_unit validation error")
	}
}

func TestUpdateMyProfile_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/profile", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	UpdateMyProfile(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestUpdateMyProfile_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/profile", bytes.NewBufferString(`{"first_name":"John","last_name":"Doe","height_value":71,"height_unit":"cm","date_of_birth":null,"sex":null}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	UpdateMyProfile(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}

	var body struct {
		Errors map[string][]string `json:"errors"`
	}

	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if _, ok := body.Errors["current_weight_value"]; !ok {
		t.Fatalf("expected current_weight_value validation error")
	}
}

func TestPatchMyProfile_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/profile", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	PatchMyProfile(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestPatchMyProfile_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/profile", bytes.NewBufferString(`{"height_unit":"cm","unknown_field":"x"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	PatchMyProfile(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}

	var body struct {
		Errors map[string][]string `json:"errors"`
	}

	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if _, ok := body.Errors["unknown_field"]; !ok {
		t.Fatalf("expected unknown_field validation error")
	}
}

func TestDeleteMyAccount_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/profile", nil)
	rec := httptest.NewRecorder()

	DeleteMyAccount(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetMyWeightLogs_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/weight-logs", nil)
	rec := httptest.NewRecorder()

	GetMyWeightLogs(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetMyWeightLogs_Validation(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/weight-logs?page=abc&per_page=-1&start_date=bad&end_date=bad&sort=sideways", nil)
	rec := httptest.NewRecorder()

	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	GetMyWeightLogs(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}
