package handlers

import (
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetSettingsUnits(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	settings, err := services.GetFrontendSettings()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch settings units")
		return
	}

	writeSuccess(w, http.StatusOK, "Settings units fetched successfully", map[string]any{
		"allowed_weight_units": settings.AllowedWeightUnits,
		"allowed_height_units": settings.AllowedHeightUnits,
	})
}
