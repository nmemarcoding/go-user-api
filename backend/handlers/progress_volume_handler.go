package handlers

import (
	"net/http"
	"strings"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetProgressVolume(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	rangeValue := strings.TrimSpace(r.URL.Query().Get("range"))
	if rangeValue == "" {
		rangeValue = "30d"
	}
	if rangeValue != "7d" && rangeValue != "30d" && rangeValue != "90d" && rangeValue != "1y" {
		writeValidationError(w, map[string][]string{
			"range": {"The range must be one of 7d, 30d, 90d, or 1y"},
		})
		return
	}

	result, err := services.GetProgressVolume(userID, services.ProgressVolumeListOptions{Range: rangeValue})
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch volume progress")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Volume progress fetched successfully", result)
}
