package handlers

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

type completeWorkoutSessionExerciseSetRestRequest struct {
	RestSecondsActual *int `json:"rest_seconds_actual"`
}

func CompleteWorkoutSessionExerciseSetRest(w http.ResponseWriter, r *http.Request) {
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

	var req completeWorkoutSessionExerciseSetRestRequest
	if err := decoder.Decode(&req); err != nil && !errors.Is(err, io.EOF) {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if req.RestSecondsActual != nil && *req.RestSecondsActual < 0 {
		writeValidationError(w, map[string][]string{
			"rest_seconds_actual": {"The rest seconds actual cannot be negative"},
		})
		return
	}

	if req.RestSecondsActual != nil {
		result, err := services.UpdateWorkoutSessionExerciseSet(services.UpdateWorkoutSessionExerciseSetInput{
			UserID:            userID,
			WorkoutID:         workoutID,
			WorkoutExerciseID: workoutExerciseID,
			WorkoutSetID:      workoutSetID,
			RestSecondsActual: req.RestSecondsActual,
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
				writeError(w, http.StatusInternalServerError, "Failed to complete workout session exercise set rest")
			}
			return
		}

		writeSuccess(w, http.StatusOK, "Workout session exercise set rest completed successfully", map[string]any{
			"workout_session_exercise_set": result.Set,
		})
		return
	}

	result, err := services.GetWorkoutSessionExerciseSet(userID, workoutID, workoutExerciseID, workoutSetID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrWorkoutSessionNotFound, services.ErrWorkoutSessionExerciseNotFound, services.ErrWorkoutSessionExerciseSetNotFound:
			writeError(w, http.StatusNotFound, "Workout session exercise set not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to complete workout session exercise set rest")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout session exercise set rest completed successfully", map[string]any{
		"workout_session_exercise_set": result.Set,
	})
}
