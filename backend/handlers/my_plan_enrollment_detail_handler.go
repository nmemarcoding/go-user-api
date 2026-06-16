package handlers

import (
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetMyPlanEnrollment(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	enrollmentID, ok := parseInt64Param(w, r, "enrollmentId")
	if !ok {
		return
	}

	enrollment, err := services.GetMyPlanEnrollmentByID(userID, enrollmentID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrMyPlanEnrollmentNotFound:
			writeError(w, http.StatusNotFound, "Plan enrollment not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch plan enrollment")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Plan enrollment fetched successfully", map[string]any{
		"enrollment": enrollment,
	})
}
