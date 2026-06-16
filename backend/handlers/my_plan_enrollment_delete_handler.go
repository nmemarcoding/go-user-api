package handlers

import (
	"errors"
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

func DeleteMyPlanEnrollment(w http.ResponseWriter, r *http.Request) {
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

	enrollment, err := services.DeleteMyPlanEnrollment(userID, enrollmentID)
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrMyPlanEnrollmentNotFound):
			writeError(w, http.StatusNotFound, "Plan enrollment not found")
		default:
			writeError(w, http.StatusBadRequest, "Enrollment has workout history")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Plan enrollment deleted successfully", map[string]any{
		"enrollment": enrollment,
	})
}
