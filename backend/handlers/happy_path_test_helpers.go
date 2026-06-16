package handlers

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
)

func withAuthContext(req *http.Request, userID int64, email string) *http.Request {
	ctx := context.WithValue(req.Context(), middleware.UserIDKey, userID)
	if email != "" {
		ctx = context.WithValue(ctx, middleware.EmailKey, email)
	}
	return req.WithContext(ctx)
}

func withChiParams(req *http.Request, params map[string]string) *http.Request {
	ctx, _ := req.Context().Value(chi.RouteCtxKey).(*chi.Context)
	if ctx == nil {
		ctx = chi.NewRouteContext()
	}
	for key, value := range params {
		ctx.URLParams.Add(key, value)
		req.SetPathValue(key, value)
	}
	return req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
}

func withPathValues(req *http.Request, params map[string]string) *http.Request {
	ctx, _ := req.Context().Value(chi.RouteCtxKey).(*chi.Context)
	if ctx == nil {
		ctx = chi.NewRouteContext()
	}
	for key, value := range params {
		req.SetPathValue(key, value)
		ctx.URLParams.Add(key, value)
	}
	return req.WithContext(context.WithValue(req.Context(), chi.RouteCtxKey, ctx))
}

func decodeJSONResponse(t *testing.T, rec *httptest.ResponseRecorder) map[string]any {
	t.Helper()

	var payload map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &payload); err != nil {
		t.Fatalf("failed to decode response body: %v", err)
	}
	return payload
}

func assertEnvelopeKeys(t *testing.T, payload map[string]any, keys ...string) map[string]any {
	t.Helper()

	if success, ok := payload["success"].(bool); !ok || !success {
		t.Fatalf("expected success=true, got %v", payload["success"])
	}

	data, ok := payload["data"].(map[string]any)
	if !ok {
		t.Fatalf("expected data object, got %T", payload["data"])
	}

	for _, key := range keys {
		if _, ok := data[key]; !ok {
			t.Fatalf("expected data to contain key %q, got %v", key, data)
		}
	}

	return data
}
