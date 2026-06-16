package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

type completeWorkoutSessionExerciseSetRequest struct {
	ActualReps        *int     `json:"actual_reps"`
	ActualWeightValue *float64 `json:"actual_weight_value"`
	ActualWeightUnit  *string  `json:"actual_weight_unit"`
}

func CompleteWorkoutSessionExerciseSet(w http.ResponseWriter, r *http.Request) {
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

	rawSetID := strings.TrimSpace(chi.URLParam(r, "setId"))
	workoutSetID, err := strconv.ParseInt(rawSetID, 10, 64)
	if err != nil || workoutSetID <= 0 {
		writeValidationError(w, map[string][]string{
			"set_id": {"The set id must be a positive integer"},
		})
		return
	}

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req completeWorkoutSessionExerciseSetRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors := map[string][]string{}
	if req.ActualReps == nil || *req.ActualReps < 0 {
		validationErrors["actual_reps"] = []string{"The actual reps field is required and cannot be negative"}
	}
	if req.ActualWeightValue == nil || *req.ActualWeightValue < 0 {
		validationErrors["actual_weight_value"] = []string{"The actual weight value field is required and cannot be negative"}
	}
	if req.ActualWeightUnit == nil || strings.TrimSpace(*req.ActualWeightUnit) == "" {
		validationErrors["actual_weight_unit"] = []string{"The actual weight unit field is required"}
	}
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	now := time.Now().UTC()
	result, err := services.UpdateWorkoutSessionExerciseSet(services.UpdateWorkoutSessionExerciseSetInput{
		UserID:            userID,
		WorkoutID:         workoutID,
		WorkoutExerciseID: workoutExerciseID,
		WorkoutSetID:      workoutSetID,
		ActualReps:        req.ActualReps,
		ActualWeightValue: req.ActualWeightValue,
		ActualWeightUnit:  req.ActualWeightUnit,
		IsCompleted:       boolPtr(true),
		CompletedAt:       &now,
	})
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrWorkoutSessionNotFound), errors.Is(err, services.ErrWorkoutSessionExerciseNotFound), errors.Is(err, services.ErrWorkoutSessionExerciseSetNotFound):
			writeError(w, http.StatusNotFound, "Workout session exercise set not found")
		case errors.Is(err, services.ErrWorkoutSessionNotInProgress):
			writeError(w, http.StatusConflict, "Workout session is not in progress")
		case errors.Is(err, services.ErrWorkoutSessionExerciseSetAlreadyExists):
			writeValidationError(w, map[string][]string{
				"set_number": {"The set number has already been taken for this workout session exercise"},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to complete workout session exercise set")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout session exercise set completed successfully", map[string]any{
		"workout_session_exercise_set": result.Set,
	})
}

func boolPtr(value bool) *bool {
	return &value
}
