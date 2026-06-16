package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

type addWorkoutSessionExerciseSetRequest struct {
	SetNumber          int      `json:"set_number"`
	TargetRepsMin      *int     `json:"target_reps_min"`
	TargetRepsMax      *int     `json:"target_reps_max"`
	ActualReps         *int     `json:"actual_reps"`
	TargetWeightValue  *float64 `json:"target_weight_value"`
	TargetWeightUnit   *string  `json:"target_weight_unit"`
	ActualWeightValue  *float64 `json:"actual_weight_value"`
	ActualWeightUnit   *string  `json:"actual_weight_unit"`
	RestSecondsPlanned *int     `json:"rest_seconds_planned"`
}

func AddWorkoutSessionExerciseSet(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	rawWorkoutID := strings.TrimSpace(chi.URLParam(r, "workoutId"))
	workoutID, err := strconv.ParseInt(rawWorkoutID, 10, 64)
	if err != nil || workoutID <= 0 {
		writeValidationError(w, map[string][]string{
			"workout_id": {"The workout id must be a positive integer"},
		})
		return
	}

	rawExerciseID := strings.TrimSpace(chi.URLParam(r, "workoutExerciseId"))
	workoutExerciseID, err := strconv.ParseInt(rawExerciseID, 10, 64)
	if err != nil || workoutExerciseID <= 0 {
		writeValidationError(w, map[string][]string{
			"workout_exercise_id": {"The workout exercise id must be a positive integer"},
		})
		return
	}

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req addWorkoutSessionExerciseSetRequest
	if err := decoder.Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"body": {"The request body must be valid JSON"},
		})
		return
	}

	errorsMap := map[string][]string{}
	if req.SetNumber <= 0 {
		errorsMap["set_number"] = []string{"The set number field is required"}
	}
	if len(errorsMap) > 0 {
		writeValidationError(w, errorsMap)
		return
	}

	result, err := services.AddWorkoutSessionExerciseSet(services.AddWorkoutSessionExerciseSetInput{
		UserID:             userID,
		WorkoutID:          workoutID,
		WorkoutExerciseID:  workoutExerciseID,
		SetNumber:          req.SetNumber,
		TargetRepsMin:      req.TargetRepsMin,
		TargetRepsMax:      req.TargetRepsMax,
		ActualReps:         req.ActualReps,
		TargetWeightValue:  req.TargetWeightValue,
		TargetWeightUnit:   req.TargetWeightUnit,
		ActualWeightValue:  req.ActualWeightValue,
		ActualWeightUnit:   req.ActualWeightUnit,
		RestSecondsPlanned: req.RestSecondsPlanned,
	})
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrWorkoutSessionNotFound), errors.Is(err, services.ErrWorkoutSessionExerciseNotFound):
			writeError(w, http.StatusNotFound, "Workout session exercise not found")
		case errors.Is(err, services.ErrWorkoutSessionNotInProgress):
			writeError(w, http.StatusConflict, "Workout session is not in progress")
		case errors.Is(err, services.ErrWorkoutSessionExerciseSetAlreadyExists):
			writeValidationError(w, map[string][]string{
				"set_number": {"The set number has already been taken for this workout session exercise"},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to add workout session exercise set")
		}
		return
	}

	writeSuccess(w, http.StatusCreated, "Workout session exercise set created successfully", map[string]any{
		"workout_session_exercise_set": result.Set,
	})
}
