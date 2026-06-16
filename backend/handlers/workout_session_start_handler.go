package handlers

import (
	"encoding/json"
	"errors"
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

type startWorkoutSessionRequest struct {
	UserPlanEnrollmentID int64 `json:"user_plan_enrollment_id"`
	WorkoutPlanDayID     int64 `json:"workout_plan_day_id"`
}

func StartWorkoutSession(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	var req startWorkoutSessionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"body": {"The request body must be valid JSON"},
		})
		return
	}

	validationErrors := make(map[string][]string)
	if req.UserPlanEnrollmentID <= 0 {
		validationErrors["user_plan_enrollment_id"] = []string{"The user plan enrollment id field is required"}
	}
	if req.WorkoutPlanDayID <= 0 {
		validationErrors["workout_plan_day_id"] = []string{"The workout plan day id field is required"}
	}
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	result, err := services.StartWorkoutSession(services.StartWorkoutSessionInput{
		UserID:               userID,
		UserPlanEnrollmentID: req.UserPlanEnrollmentID,
		WorkoutPlanDayID:     req.WorkoutPlanDayID,
	})
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrMyPlanEnrollmentNotFound), errors.Is(err, services.ErrWorkoutPlanDayNotFound):
			writeError(w, http.StatusNotFound, "Workout plan day not found")
		case errors.Is(err, services.ErrWorkoutSessionInProgress):
			writeError(w, http.StatusConflict, "Workout session already in progress")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to start workout session")
		}
		return
	}

	writeSuccess(w, http.StatusCreated, "Workout session started successfully", result)
}
