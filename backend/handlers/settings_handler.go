package handlers

import (
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetSettings(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	settings, err := services.GetFrontendSettings()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch settings")
		return
	}

	writeSuccess(w, http.StatusOK, "Settings fetched successfully", settings)
}
