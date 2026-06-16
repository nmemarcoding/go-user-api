package handlers

import (
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetMyPlanCurrentWeek(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	result, err := services.GetMyPlanCurrentWeek(userID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrMyPlanEnrollmentNotFound:
			writeError(w, http.StatusNotFound, "Current active plan not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch current weekly schedule")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Current weekly schedule fetched successfully", result)
}
