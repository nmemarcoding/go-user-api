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

type updateWorkoutSessionExerciseSetRequest struct {
	SetNumber          *int     `json:"set_number"`
	TargetRepsMin      *int     `json:"target_reps_min"`
	TargetRepsMax      *int     `json:"target_reps_max"`
	ActualReps         *int     `json:"actual_reps"`
	TargetWeightValue  *float64 `json:"target_weight_value"`
	TargetWeightUnit   *string  `json:"target_weight_unit"`
	ActualWeightValue  *float64 `json:"actual_weight_value"`
	ActualWeightUnit   *string  `json:"actual_weight_unit"`
	RestSecondsPlanned *int     `json:"rest_seconds_planned"`
	RestSecondsActual  *int     `json:"rest_seconds_actual"`
	IsCompleted        *bool    `json:"is_completed"`
	CompletedAt        *string  `json:"completed_at"`
}

func UpdateWorkoutSessionExerciseSet(w http.ResponseWriter, r *http.Request) {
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

	var req updateWorkoutSessionExerciseSetRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors := validateUpdateWorkoutSessionExerciseSetRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	targetWeightUnit := strings.TrimSpace(valueOrEmpty(req.TargetWeightUnit))
	actualWeightUnit := strings.TrimSpace(valueOrEmpty(req.ActualWeightUnit))
	var completedAt *time.Time
	if req.CompletedAt != nil && strings.TrimSpace(*req.CompletedAt) != "" {
		parsed, parseErr := time.Parse(time.RFC3339, strings.TrimSpace(*req.CompletedAt))
		if parseErr != nil {
			writeValidationError(w, map[string][]string{
				"completed_at": {"The completed_at field must be a valid RFC3339 datetime"},
			})
			return
		}
		utc := parsed.UTC()
		completedAt = &utc
	}

	result, err := services.UpdateWorkoutSessionExerciseSet(services.UpdateWorkoutSessionExerciseSetInput{
		UserID:             userID,
		WorkoutID:          workoutID,
		WorkoutExerciseID:  workoutExerciseID,
		WorkoutSetID:       workoutSetID,
		SetNumber:          req.SetNumber,
		TargetRepsMin:      req.TargetRepsMin,
		TargetRepsMax:      req.TargetRepsMax,
		ActualReps:         req.ActualReps,
		TargetWeightValue:  req.TargetWeightValue,
		TargetWeightUnit:   stringPtrOrNil(targetWeightUnit),
		ActualWeightValue:  req.ActualWeightValue,
		ActualWeightUnit:   stringPtrOrNil(actualWeightUnit),
		RestSecondsPlanned: req.RestSecondsPlanned,
		RestSecondsActual:  req.RestSecondsActual,
		IsCompleted:        req.IsCompleted,
		CompletedAt:        completedAt,
	})
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrWorkoutSessionNotFound), errors.Is(err, services.ErrWorkoutSessionExerciseNotFound):
			writeError(w, http.StatusNotFound, "Workout session exercise set not found")
		case errors.Is(err, services.ErrWorkoutSessionExerciseSetNotFound):
			writeError(w, http.StatusNotFound, "Workout session exercise set not found")
		case errors.Is(err, services.ErrWorkoutSessionNotInProgress):
			writeError(w, http.StatusConflict, "Workout session is not in progress")
		case errors.Is(err, services.ErrWorkoutSessionExerciseSetAlreadyExists):
			writeValidationError(w, map[string][]string{
				"set_number": {"The set number has already been taken for this workout session exercise"},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update workout session exercise set")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout session exercise set updated successfully", map[string]any{
		"workout_session_exercise_set": result.Set,
	})
}

func validateUpdateWorkoutSessionExerciseSetRequest(req updateWorkoutSessionExerciseSetRequest) map[string][]string {
	errors := map[string][]string{}

	if req.SetNumber != nil && *req.SetNumber <= 0 {
		errors["set_number"] = []string{"The set number must be a positive integer"}
	}
	if req.TargetRepsMin != nil && *req.TargetRepsMin < 0 {
		errors["target_reps_min"] = []string{"The target reps min cannot be negative"}
	}
	if req.TargetRepsMax != nil && *req.TargetRepsMax < 0 {
		errors["target_reps_max"] = []string{"The target reps max cannot be negative"}
	}
	if req.TargetRepsMin != nil && req.TargetRepsMax != nil && *req.TargetRepsMin > *req.TargetRepsMax {
		errors["target_reps_min"] = []string{"The target reps min cannot be greater than target reps max"}
	}
	if req.ActualReps != nil && *req.ActualReps < 0 {
		errors["actual_reps"] = []string{"The actual reps cannot be negative"}
	}
	if req.TargetWeightValue != nil {
		if *req.TargetWeightValue < 0 {
			errors["target_weight_value"] = []string{"The target weight value cannot be negative"}
		}
		if req.TargetWeightUnit == nil || strings.TrimSpace(*req.TargetWeightUnit) == "" {
			errors["target_weight_unit"] = []string{"The target weight unit field is required when target weight value is present"}
		}
	}
	if req.TargetWeightUnit != nil && strings.TrimSpace(*req.TargetWeightUnit) != "" && req.TargetWeightValue == nil {
		errors["target_weight_value"] = []string{"The target weight value field is required when target weight unit is present"}
	}
	if req.ActualWeightValue != nil {
		if *req.ActualWeightValue < 0 {
			errors["actual_weight_value"] = []string{"The actual weight value cannot be negative"}
		}
		if req.ActualWeightUnit == nil || strings.TrimSpace(*req.ActualWeightUnit) == "" {
			errors["actual_weight_unit"] = []string{"The actual weight unit field is required when actual weight value is present"}
		}
	}
	if req.ActualWeightUnit != nil && strings.TrimSpace(*req.ActualWeightUnit) != "" && req.ActualWeightValue == nil {
		errors["actual_weight_value"] = []string{"The actual weight value field is required when actual weight unit is present"}
	}
	if req.RestSecondsPlanned != nil && *req.RestSecondsPlanned <= 0 {
		errors["rest_seconds_planned"] = []string{"The rest seconds planned must be a positive integer"}
	}
	if req.RestSecondsActual != nil && *req.RestSecondsActual < 0 {
		errors["rest_seconds_actual"] = []string{"The rest seconds actual cannot be negative"}
	}

	return errors
}

func valueOrEmpty(value *string) string {
	if value == nil {
		return ""
	}
	return *value
}
