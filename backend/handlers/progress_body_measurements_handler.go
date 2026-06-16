package handlers

import (
	"net/http"
	"strings"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetProgressBodyMeasurements(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	measurementTypeID, err := services.ParseBodyMeasurementTypeID(strings.TrimSpace(r.URL.Query().Get("measurement_type_id")))
	if err != nil {
		writeValidationError(w, map[string][]string{
			"measurement_type_id": {"The measurement type id must be a positive integer"},
		})
		return
	}

	rangeValue := strings.TrimSpace(strings.ToLower(r.URL.Query().Get("range")))
	if rangeValue == "" {
		rangeValue = "30d"
	}
	if rangeValue != "7d" && rangeValue != "30d" && rangeValue != "90d" && rangeValue != "1y" {
		writeValidationError(w, map[string][]string{
			"range": {"The range must be one of 7d, 30d, 90d, or 1y"},
		})
		return
	}

	result, err := services.GetProgressBodyMeasurements(userID, services.ProgressBodyMeasurementsOptions{
		MeasurementTypeID: measurementTypeID,
		Range:             rangeValue,
	})
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch body measurement progress")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Body measurement progress fetched successfully", result)
}
