package handlers

import (
	"encoding/json"
	"errors"
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

type patchMyPlanScheduleDayRequest struct {
	WeekdayID int64 `json:"weekday_id"`
}

func PatchMyPlanScheduleDay(w http.ResponseWriter, r *http.Request) {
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

	var req patchMyPlanScheduleDayRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"body": {"The request body must be valid JSON"},
		})
		return
	}

	if req.WeekdayID <= 0 {
		writeValidationError(w, map[string][]string{
			"weekday_id": {"The weekday id field is required"},
		})
		return
	}

	result, err := services.UpdateMyPlanScheduleDay(services.UpdateMyPlanScheduleDayInput{
		UserID:        userID,
		EnrollmentID:  enrollmentID,
		ScheduleDayID: scheduleDayID,
		WeekdayID:     req.WeekdayID,
	})
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrMyPlanEnrollmentNotFound), errors.Is(err, services.ErrMyPlanScheduleNotFound):
			writeError(w, http.StatusNotFound, "Schedule day not found")
		case errors.Is(err, services.ErrMyPlanScheduleDayDuplicate):
			writeError(w, http.StatusConflict, "Weekday already exists in this schedule")
		default:
			writeValidationError(w, map[string][]string{
				"weekday_id": {err.Error()},
			})
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Plan schedule day updated successfully", result)
}
