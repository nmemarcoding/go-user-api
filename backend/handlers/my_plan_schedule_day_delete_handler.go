package handlers

import (
	"errors"
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

func DeleteMyPlanScheduleDay(w http.ResponseWriter, r *http.Request) {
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

	scheduleDayID, ok := parseInt64Param(w, r, "scheduleDayId")
	if !ok {
		return
	}

	result, err := services.DeleteMyPlanScheduleDay(services.DeleteMyPlanScheduleDayInput{
		UserID:        userID,
		EnrollmentID:  enrollmentID,
		ScheduleDayID: scheduleDayID,
	})
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrMyPlanEnrollmentNotFound), errors.Is(err, services.ErrMyPlanScheduleNotFound):
			writeError(w, http.StatusNotFound, "Plan schedule day not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to delete plan schedule day")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Plan schedule day deleted successfully", result)
}
