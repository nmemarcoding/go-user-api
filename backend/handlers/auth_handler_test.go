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

func TestForgotPassword_RequiresEmail(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/auth/forgot-password", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ForgotPassword(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}

	var body map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if body["message"] != "Validation failed" {
		t.Fatalf("expected validation failed message, got %#v", body["message"])
	}
}

func TestForgotPassword_RejectsInvalidEmail(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/auth/forgot-password", bytes.NewBufferString(`{"email":"not-an-email"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ForgotPassword(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}

	var body struct {
		Success bool                `json:"success"`
		Message string              `json:"message"`
		Errors  map[string][]string `json:"errors"`
	}

	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if body.Success {
		t.Fatalf("expected success=false")
	}

	if got := body.Errors["email"]; len(got) != 1 || got[0] != "The email must be a valid email address" {
		t.Fatalf("unexpected email errors: %#v", got)
	}
}

func TestResetPassword_RequiresFields(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/auth/reset-password", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ResetPassword(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}

	var body struct {
		Success bool                `json:"success"`
		Message string              `json:"message"`
		Errors  map[string][]string `json:"errors"`
	}

	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if body.Message != "Validation failed" {
		t.Fatalf("unexpected message: %s", body.Message)
	}

	if _, ok := body.Errors["token"]; !ok {
		t.Fatalf("expected token validation error")
	}
}

func TestResetPassword_RejectsWeakPasswordAndMismatch(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/auth/reset-password", bytes.NewBufferString(`{"token":"abc","password":"weak","password_confirmation":"different"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ResetPassword(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}

	var body struct {
		Errors map[string][]string `json:"errors"`
	}

	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if got := body.Errors["password"]; len(got) < 2 {
		t.Fatalf("expected password mismatch and strength errors, got %#v", got)
	}
}

func TestChangePassword_RequiresFields(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/auth/change-password", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctxReq := req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	ChangePassword(rec, ctxReq)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}
}

func TestChangePassword_RejectsMismatchReuseAndWeakPassword(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/auth/change-password", bytes.NewBufferString(`{"current_password":"SamePass1!","new_password":"SamePass1!","new_password_confirmation":"different"}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ctxReq := req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, int64(1)))
	ChangePassword(rec, ctxReq)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}

	var body struct {
		Errors map[string][]string `json:"errors"`
	}

	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if got := body.Errors["new_password"]; len(got) < 2 {
		t.Fatalf("expected multiple new_password errors, got %#v", got)
	}
}

func TestVerifyEmail_RequiresToken(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/auth/verify-email", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	VerifyEmail(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, rec.Code)
	}

	var body struct {
		Message string              `json:"message"`
		Errors  map[string][]string `json:"errors"`
	}

	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if body.Message != "Validation failed" {
		t.Fatalf("unexpected message: %s", body.Message)
	}

	if got := body.Errors["token"]; len(got) != 1 || got[0] != "The token field is required" {
		t.Fatalf("unexpected token errors: %#v", got)
	}
}

func TestResendVerificationEmail_RequiresAuthentication(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/auth/resend-verification", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	ResendVerificationEmail(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
