package handlers

import (
	"context"
	"net/http"
	"time"

	"my-go-server/config"
)

func ReadyCheck(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
	defer cancel()

	if err := config.DB.PingContext(ctx); err != nil {
		writeError(w, http.StatusServiceUnavailable, "Database unavailable")
		return
	}

	writeSuccess(w, http.StatusOK, "Ready", map[string]any{})
}
