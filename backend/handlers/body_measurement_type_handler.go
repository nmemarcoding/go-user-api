package handlers

import (
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetBodyMeasurementTypes(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	types, err := services.ListBodyMeasurementTypes()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch body measurement types")
		return
	}

	writeSuccess(w, http.StatusOK, "Body measurement types fetched successfully", map[string]any{
		"items": types,
	})
}
