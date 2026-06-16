package handlers

import "net/http"

func HealthCheck(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	writeSuccess(w, http.StatusOK, "OK", map[string]any{})
}
