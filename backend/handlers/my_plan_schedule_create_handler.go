package handlers

import (
	"encoding/json"
	"errors"
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

type createMyPlanScheduleRequest struct {
	Items []services.CreateMyPlanScheduleItem `json:"items"`
}

func CreateMyPlanSchedule(w http.ResponseWriter, r *http.Request) {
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

	var req createMyPlanScheduleRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"body": {"The request body must be valid JSON"},
		})
		return
	}

	if len(req.Items) == 0 {
		writeValidationError(w, map[string][]string{
			"items": {"The items field is required"},
		})
		return
	}

	result, err := services.CreateMyPlanSchedule(services.CreateMyPlanScheduleInput{
		UserID:       userID,
		EnrollmentID: enrollmentID,
		Items:        req.Items,
	})
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrMyPlanEnrollmentNotFound):
			writeError(w, http.StatusNotFound, "Plan enrollment not found")
		case errors.Is(err, services.ErrMyPlanScheduleAlreadyExists):
			writeError(w, http.StatusConflict, "Plan schedule already exists")
		default:
			writeValidationError(w, map[string][]string{
				"items": {err.Error()},
			})
		}
		return
	}

	writeSuccess(w, http.StatusCreated, "Plan schedule created successfully", result)
}
